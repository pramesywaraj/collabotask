package workspace

import (
	"collabotask/internal/domain"
	"collabotask/pkg/validator"
	"context"
	"errors"
	"fmt"

	"github.com/google/uuid"
)

func (wu *WorkspaceUseCase) GetWorkspaceDetail(ctx context.Context, input GetWorkspaceDetailInput) (*GetWorkspaceDetailOutput, error) {
	if err := validator.Struct(input); err != nil {
		return nil, fmt.Errorf("workspace detail validation failed: %w", err)
	}

	requesterMember, err := wu.workspaceMemberRepo.GetByWorkspaceAndUser(ctx, input.WorkspaceID, input.RequesterID)
	if err != nil {
		if errors.Is(err, domain.ErrMemberNotFound) {
			return nil, domain.ErrUserNotInWorkspace
		}
		return nil, fmt.Errorf("failed to fetch workspace membership for requester: %w", err)
	}
	if requesterMember == nil || requesterMember.IsEmpty() {
		return nil, domain.ErrUserNotInWorkspace
	}

	workspace, err := wu.workspaceRepo.GetByID(ctx, input.WorkspaceID)
	if err != nil {
		if errors.Is(err, domain.ErrWorkspaceNotFound) {
			return nil, domain.ErrWorkspaceNotFound
		}
		return nil, fmt.Errorf("failed to fetch workspace: %w", err)
	}
	if workspace == nil {
		return nil, domain.ErrWorkspaceNotFound
	}

	members, err := wu.workspaceMemberRepo.GetMembersByWorkspace(ctx, input.WorkspaceID)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch workspace members: %w", err)
	}

	userIDs := make([]uuid.UUID, 0, len(members))
	for _, member := range members {
		userIDs = append(userIDs, member.UserID)
	}

	usersMap, err := wu.userRepo.GetByIds(ctx, userIDs)
	if err != nil {
		return nil, fmt.Errorf("failed to fetch member details: %w", err)
	}

	workspaceMembers := make([]WorkspaceMember, 0, len(members))
	for _, member := range members {
		user, ok := usersMap[member.UserID]

		//TODO: Need to check whether it can be optimized
		// Context: if one fail how's the others?
		if !ok || user == nil {
			return nil, domain.ErrUserNotFound
		}
		workspaceMembers = append(workspaceMembers, WorkspaceMember{
			UserID:    user.ID,
			Email:     user.Email,
			Name:      user.Name,
			AvatarURL: user.AvatarURL,
			Role:      member.Role,
			JoinedAt:  member.JoinedAt,
		})
	}

	return &GetWorkspaceDetailOutput{
		Workspace: WorkspaceDetail{
			Workspace: workspace,
			UserRole:  requesterMember.Role,
			Members:   workspaceMembers,
		},
	}, nil
}
