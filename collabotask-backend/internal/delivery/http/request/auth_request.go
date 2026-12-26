package request

type RegisterRequest struct {
	Email string `json:"email" binding:"required,email"`
	// 1 to 255 characters, after trimming spaces
	Name     string `json:"name" binding:"required"`
	Password string `json:"password" binding:"required,min=8"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}
