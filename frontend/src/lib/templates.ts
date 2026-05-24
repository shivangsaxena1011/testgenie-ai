export const TEMPLATES = {
  "login_api": {
    "name": "Login API",
    "input_type": "swagger",
    "description": "JSON API endpoint for JWT-based user authentication, requiring email and password.",
    "content": `{
  "openapi": "3.0.0",
  "info": {
    "title": "Auth API",
    "version": "1.0.0"
  },
  "paths": {
    "/api/v1/auth/login": {
      "post": {
        "summary": "Authenticate User",
        "description": "Verifies credentials and returns a JWT token.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": ["email", "password"],
                "properties": {
                  "email": {
                    "type": "string",
                    "format": "email",
                    "example": "user@example.com"
                  },
                  "password": {
                    "type": "string",
                    "minLength": 8,
                    "example": "P@ssw0rd123"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Login Successful",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "token": { "type": "string" },
                    "expires_in": { "type": "integer" },
                    "user": {
                      "type": "object",
                      "properties": {
                        "id": { "type": "string" },
                        "name": { "type": "string" },
                        "role": { "type": "string" }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": { "description": "Invalid input format" },
          "401": { "description": "Invalid email or password" },
          "429": { "description": "Too many failed login attempts" }
        }
      }
    }
  }
}`
  },
  "payment_api": {
    "name": "Payment API Gateway",
    "input_type": "text",
    "description": "Requirements for credit card charge process with currency validation and refund logic.",
    "content": `Process charge API requirements:
1. Endpoint: POST /api/v2/payments/charge
2. Payload: { amount: decimal, currency: string(3-char), payment_method_id: string, capture: boolean }
3. Rules:
   - Amount must be greater than 0.50 (minimum processing charge).
   - Currency must be USD, EUR, or GBP.
   - payment_method_id must match pm_xxxxxx pattern.
   - If capture is false, authorize-only transaction occurs.
4. Security: Request must contain X-Idempotency-Key header. If the key exists in cache, return the original response to prevent double charges.
5. Sinks: Calls external stripe gateway. Handlers must handle timeouts and rate limit (HTTP 429) errors from Stripe.`
  },
  "checkout_flow": {
    "name": "E-commerce Checkout Flow",
    "input_type": "text",
    "description": "Frontend cart checkout flow description incorporating warehouse check and cart validation.",
    "content": `E-commerce frontend shopping cart checkout flow description:
1. User clicks 'Checkout' from shopping cart page.
2. System calls /cart/validate to check items availability.
3. If items are sold out, show alert dialog to user, refresh cart items, and block progression.
4. User selects shipping address (or enters a new one) and shipping method (Standard, Express).
5. If address is outside shipping zone, display 'Zone Not Supported' error inline.
6. User enters promotion code (optional) - System calls /promo/apply. If code is invalid/expired, show inline warning.
7. User selects payment method (Credit Card, PayPal) and clicks 'Place Order'.
8. Spinner displays, clicking is disabled. Order request POSTs to /order/create.
9. On success (201 Created), user redirected to /checkout/success?orderId=xxxx.
10. On failure, error banner appears, payment section unlocks, cart items are preserved.`
  },
  "banking_transfer": {
    "name": "Banking Transfer API",
    "input_type": "code",
    "description": "Backend implementation of account balance checking, debiting, and transaction logging.",
    "content": `# Python/FastAPI - Bank Account Transfer Implementation
@app.post("/api/v1/accounts/transfer")
def transfer_funds(
    request: TransferRequest, 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve accounts
    source_acc = db.query(Account).filter_by(id=request.source_account_id, owner_id=current_user.id).first()
    dest_acc = db.query(Account).filter_by(id=request.destination_account_id).first()

    if not source_acc:
        raise HTTPException(status_code=404, detail="Source account not found or unauthorized")
    if not dest_acc:
        raise HTTPException(status_code=404, detail="Destination account not found")

    # Check balance
    if source_acc.balance < request.amount:
        raise HTTPException(status_code=400, detail="Insufficient funds")

    # Limit check
    if request.amount > current_user.daily_transfer_limit:
        raise HTTPException(status_code=400, detail="Daily transfer limit exceeded")

    # Perform transaction
    try:
        source_acc.balance -= request.amount
        dest_acc.balance += request.amount

        # Log transaction
        tx = Transaction(
            sender_id=current_user.id,
            source_account_id=source_acc.id,
            dest_account_id=dest_acc.id,
            amount=request.amount,
            status="COMPLETED",
            timestamp=datetime.utcnow()
        )
        db.add(tx)
        db.commit()
        return {"status": "success", "transaction_id": tx.id, "remaining_balance": source_acc.balance}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail="Internal transfer transaction error")`
  },
  "jwt_auth": {
    "name": "Authentication System (JWT)",
    "input_type": "text",
    "description": "Detailed rules for user registration, token generation, refresh tokens, and password reset.",
    "content": `Security requirements for User Registration and Session Authentication:
1. User Registration: Requires email, password, and password confirmation. Passwords must be run through zxcvbn and require score >= 3 (Strong).
2. Registration emails must be verified. A token is sent via email valid for 2 hours. User remains in PENDING status.
3. Session Authentication: Access token (JWT, valid for 15 minutes) contains user_id and roles. Refresh token (stored in HttpOnly secure cookie, valid for 7 days) stored in DB.
4. Logout: Revokes the refresh token from DB and clears cookies.
5. Password Reset: Sends an email link. The link has a token hashed with the current user password hash. Once the password changes, the link automatically invalidates.`
  }
};
