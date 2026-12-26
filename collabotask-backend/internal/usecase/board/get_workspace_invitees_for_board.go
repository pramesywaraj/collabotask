package board

import (
	"collabotask/internal/domain"
	"collabotask/pkg/validator"
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
)

func (bu *BoardUseCase) GetWorkspaceInviteesForBoard(ctx context.Context, input GetWorkspaceInviteesForBoardInput) (*GetWorkspaceInviteesForBoardOutput, error) {
	if err := validator.Struct(input); err != nil {
		return nil, fmt.Errorf("failed to validate list workspace invitees for board input: %w", err)
	}

	board, err := bu.boardRepo.GetByID(ctx, input.BoardID)
	if err != nil {
		if errors.Is(err, domain.ErrBoardNotFound) {
			return nil, domain.ErrBoardNotFound
		}
		return nil, fmt.Errorf("failed to fetch board: %w", err)
	}
	if board == nil || board.WorkspaceID != input.WorkspaceID || board.IsArchived {
		return nil, domain.ErrBoardNotFound
	}

	workspaceMember, err := bu.workspaceMemberRepo.GetByWorkspaceAndUser(ctx, input.WorkspaceID, input.RequesterID)
	if err != nil {
		if errors.Is(err, domain.ErrMemberNotFound) {
			return nil, domain.ErrUserNotInWorkspace
		}
		return nil, fmt.Errorf("failed to check user existence in workspace: %w", err)
	}
	if workspaceMember == nil || workspaceMember.IsEmpty() {
		return nil, domain.ErrUserNotInWorkspace
	}

	boardMember, err := bu.boardMemberRepo.GetMemberByBoardAndUser(ctx, input.BoardID, input.RequesterID)
	if err != nil && !errors.Is(err, domain.ErrBoardMemberNotFound) {
		return nil, fmt.Errorf("failed to check requester permission: %w", err)
	}

	canManage := canAdministerBoard(boardMember, workspaceMember)
	if !canManage {
		return nil, domain.ErrBoardPermissionDenied
	}

	workspaceMembers, err := bu.workspaceMemberRepo.GetMembersByWorkspace(ctx, input.WorkspaceID)
	if err != nil {
		return nil, fmt.Errorf("failed to list workspace members: %w", err)
	}

	boardMembers, err := bu.boardMemberRepo.GetMembersByBoard(ctx, input.BoardID)
	if err != nil {
		return nil, fmt.Errorf("failed to list board members: %w", err)
	}

	boardMemberIDs := make(map[uuid.UUID]bool, len(boardMembers))
	for _, bm := range boardMembers {
		boardMemberIDs[bm.UserID] = true
	}

	userIDs := make([]uuid.UUID, 0, len(workspaceMembers))
	for _, wm := range workspaceMembers {
		userIDs = append(userIDs, wm.UserID)
	}

	users, err := bu.userRepo.GetByIds(ctx, userIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch user details: %w", err)
	}

	members := make([]BoardInvitee, 0, len(workspaceMembers))
	for _, wm := range workspaceMembers {
		user, ok := users[wm.UserID]
		if !ok || user == nil {
			continue
		}
		members = append(members, BoardInvitee{
			UserID:        wm.UserID,
			Email:         user.Email,
			Name:          user.Name,
			AvatarURL:     user.AvatarURL,
			WorkspaceRole: wm.Role,
			IsBoardMember: boardMemberIDs[wm.UserID],
		})
	}

	return &GetWorkspaceInviteesForBoardOutput{
		Members: members,
	}, nil
}
