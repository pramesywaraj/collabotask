package board

import (
	"collabotask/internal/domain"
	"collabotask/internal/domain/entity"
	"collabotask/internal/domain/repository"
	"collabotask/internal/usecase/common"
	"collabotask/pkg/validator"
	"context"
	"errors"
	"fmt"
)

func (bu *BoardUseCase) RemoveMember(ctx context.Context, input RemoveMemberInput) error {
	if err := validator.Struct(input); err != nil {
		return fmt.Errorf("failed to validate remove member input: %w", err)
	}

	if input.RequesterID == input.UserID {
		return domain.ErrCannotRemoveYourself
	}

	board, err := bu.boardRepo.GetByID(ctx, input.BoardID)
	if err != nil {
		if errors.Is(err, domain.ErrBoardNotFound) {
			return domain.ErrBoardNotFound
		}
		return fmt.Errorf("failed to verify board existence: %w", err)
	}
	if board == nil || board.IsEmpty() || board.IsArchived || board.WorkspaceID != input.WorkspaceID {
		return domain.ErrBoardNotFound
	}

	workspaceMember, err := bu.workspaceMemberRepo.GetByWorkspaceAndUser(ctx, input.WorkspaceID, input.RequesterID)
	if err != nil {
		if errors.Is(err, domain.ErrMemberNotFound) {
			return domain.ErrUserNotInWorkspace
		}
		return fmt.Errorf("failed to fetch workspace membership for requester: %w", err)
	}
	if workspaceMember == nil || workspaceMember.IsEmpty() {
		return domain.ErrUserNotInWorkspace
	}

	boardMember, err := bu.boardMemberRepo.GetMemberByBoardAndUser(ctx, input.BoardID, input.RequesterID)
	if err != nil && !errors.Is(err, domain.ErrBoardMemberNotFound) {
		return fmt.Errorf("failed to check requester permission: %w", err)
	}

	canManage := canAdministerBoard(boardMember, workspaceMember)
	if !canManage {
		return domain.ErrBoardPermissionDenied
	}

	var affectedCards []repository.AffectedCard
	if err := bu.tx.WithinTransaction(ctx, func(ctx context.Context) error {
		var txErr error
		affectedCards, txErr = bu.boardMemberRepo.RemoveWithParticipationCascade(ctx, input.BoardID, input.UserID)
		if txErr != nil {
			if errors.Is(txErr, domain.ErrBoardMemberNotFound) {
				return domain.ErrBoardMemberNotFound
			}
			return fmt.Errorf("failed to remove member from board: %w", txErr)
		}
		return common.LogActivity(ctx, bu.activityRepo, input.RequesterID, &entity.Activity{
			BoardID:    input.BoardID,
			ActionType: entity.ActivityActionRemoved,
			EntityType: entity.ActivityEntityMember,
			EntityID:   input.UserID,
			Metadata:   map[string]any{entity.ActivityMetaSource: "board"},
		})
	}); err != nil {
		return err
	}

	// Evict-first ordering (§4.5 UC-19b): evict → MEMBER_REMOVED → CARD_UPDATED per cleared card.
	// Non-silent reason → adapter sends ACCESS_REVOKED to the evicted user before teardown.
	bu.broadcaster.EvictUser(input.BoardID, input.UserID, common.EvictReasonRemoved)
	bu.broadcaster.Broadcast(input.BoardID, common.MemberRemoved{
		BoardID: input.BoardID,
		UserID:  input.UserID,
	})
	common.BroadcastClearedCards(bu.broadcaster, affectedCards)

	return nil
}
