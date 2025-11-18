package response

import "time"

type Review struct {
	ID        uint       `json:"id"`
	Rating    int        `json:"rating"`
	Comment   string     `json:"comment"`
	CreatedAt time.Time  `json:"created_at"`
	User      ReviewUser `json:"user"`
}

type ReviewUser struct {
	ID        uint   `json:"id"`
	Username  string `json:"username"`
	FirstName string `json:"first_name"`
	LastName  string `json:"last_name"`
	File      string `json:"file"`
}
