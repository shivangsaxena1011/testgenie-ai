# Prebuilt templates and high-fidelity mocks for TestGenie AI

TEMPLATES = {
    "login_api": {
        "name": "Login API",
        "input_type": "swagger",
        "description": "JSON API endpoint for JWT-based user authentication, requiring email and password.",
        "content": """{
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
}"""
    },
    "payment_api": {
        "name": "Payment API Gateway",
        "input_type": "text",
        "description": "Requirements for credit card charge process with currency validation and refund logic.",
        "content": """Process charge API requirements:
1. Endpoint: POST /api/v2/payments/charge
2. Payload: { amount: decimal, currency: string(3-char), payment_method_id: string, capture: boolean }
3. Rules:
   - Amount must be greater than 0.50 (minimum processing charge).
   - Currency must be USD, EUR, or GBP.
   - payment_method_id must match pm_xxxxxx pattern.
   - If capture is false, authorize-only transaction occurs.
4. Security: Request must contain X-Idempotency-Key header. If the key exists in cache, return the original response to prevent double charges.
5. Sinks: Calls external stripe gateway. Handlers must handle timeouts and rate limit (HTTP 429) errors from Stripe."""
    },
    "checkout_flow": {
        "name": "E-commerce Checkout Flow",
        "input_type": "text",
        "description": "Frontend cart checkout flow description incorporating warehouse check and cart validation.",
        "content": """E-commerce frontend shopping cart checkout flow description:
1. User clicks 'Checkout' from shopping cart page.
2. System calls /cart/validate to check items availability.
3. If items are sold out, show alert dialog to user, refresh cart items, and block progression.
4. User selects shipping address (or enters a new one) and shipping method (Standard, Express).
5. If address is outside shipping zone, display 'Zone Not Supported' error inline.
6. User enters promotion code (optional) - System calls /promo/apply. If code is invalid/expired, show inline warning.
7. User selects payment method (Credit Card, PayPal) and clicks 'Place Order'.
8. Spinner displays, clicking is disabled. Order request POSTs to /order/create.
9. On success (201 Created), user redirected to /checkout/success?orderId=xxxx.
10. On failure, error banner appears, payment section unlocks, cart items are preserved."""
    },
    "banking_transfer": {
        "name": "Banking Transfer API",
        "input_type": "code",
        "description": "Backend implementation of account balance checking, debiting, and transaction logging.",
        "content": """# Python/FastAPI - Bank Account Transfer Implementation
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
        raise HTTPException(status_code=500, detail="Internal transfer transaction error")"""
    },
    "jwt_auth": {
        "name": "Authentication System (JWT)",
        "input_type": "text",
        "description": "Detailed rules for user registration, token generation, refresh tokens, and password reset.",
        "content": """Security requirements for User Registration and Session Authentication:
1. User Registration: Requires email, password, and password confirmation. Passwords must be run through zxcvbn and require score >= 3 (Strong).
2. Registration emails must be verified. A token is sent via email valid for 2 hours. User remains in PENDING status.
3. Session Authentication: Access token (JWT, valid for 15 minutes) contains user_id and roles. Refresh token (stored in HttpOnly secure cookie, valid for 7 days) stored in DB.
4. Logout: Revokes the refresh token from DB and clears cookies.
5. Password Reset: Sends an email link. The link has a token hashed with the current user password hash. Once the password changes, the link automatically invalidates."""
    }
}

# Real-looking AI Generated results for the templates
MOCK_GENERATIONS = {
    "login_api": {
        "summary": "AI successfully generated 8 test cases for Auth API. Coverage score is high (88%), with 2 identified critical risk areas resolved.",
        "coverage": {
            "functional": 92,
            "security": 85,
            "edge_case": 80,
            "regression": 95
        },
        "confidence": {
            "test_confidence": 94,
            "risk_confidence": 88,
            "coverage_confidence": 91
        },
        "risks": [
            {
                "id": "RISK-01",
                "title": "Missing Password Rate Limiting",
                "description": "The endpoint does not explicitly detail an IP-based lockout mechanism in the swagger. Brute-force attacks are highly probable.",
                "severity": "critical",
                "mitigation": "Implement a sliding-window rate limiter utilizing Redis for the /api/v1/auth/login route (e.g. max 5 failures per email/IP per 15 mins)."
            },
            {
                "id": "RISK-02",
                "title": "JWT Signature Tampering Vulnerability",
                "description": "If token parsing is not configured correctly, attackers might send tokens with the 'none' hashing algorithm.",
                "severity": "high",
                "mitigation": "Ensure jwt validation library explicitly enforces asymmetric (RS256) or symmetric (HS256) signature verification and rejects algorithm: none."
            }
        ],
        "test_cases": [
            {
                "id": "TC-01",
                "title": "Successful Login with Valid Credentials",
                "type": "functional",
                "description": "Sends a POST request with valid email format and standard password matching database records.",
                "input": "POST /api/v1/auth/login\nPayload: { \"email\": \"qa_tester@example.com\", \"password\": \"SecurePass123!\" }",
                "expected": "HTTP 200 OK\nBody: { \"token\": \"eyJhbGci...\", \"expires_in\": 3600, \"user\": { \"id\": \"usr_102\", \"name\": \"QA Tester\", \"role\": \"admin\" } }",
                "reasoning": "Verifies the happy path works, tokens are issued, expiry is set, and proper user roles are correctly returned.",
                "severity": "critical"
            },
            {
                "id": "TC-02",
                "title": "Invalid Password - Unauthorized Access",
                "type": "negative",
                "description": "Sends a POST request with a registered email but incorrect password to confirm rejection.",
                "input": "POST /api/v1/auth/login\nPayload: { \"email\": \"qa_tester@example.com\", \"password\": \"WrongPassword!\" }",
                "expected": "HTTP 401 Unauthorized\nBody: { \"detail\": \"Invalid email or password\" }",
                "reasoning": "Validates that unauthorized passwords do not yield active sessions and returns clean user-agnostic error messages.",
                "severity": "critical"
            },
            {
                "id": "TC-03",
                "title": "Missing Required Email/Password Fields",
                "type": "negative",
                "description": "Sends empty payload or payload missing required fields to check schema validation.",
                "input": "POST /api/v1/auth/login\nPayload: { \"email\": \"\" }",
                "expected": "HTTP 400 Bad Request\nBody: { \"detail\": \"Missing required fields: password\" }",
                "reasoning": "Prevents crashes on backend and verifies structural constraints defined in OpenAPI specs.",
                "severity": "medium"
            },
            {
                "id": "TC-04",
                "title": "SQL Injection in Email Input",
                "type": "security",
                "description": "Attempts SQL payload in email field to verify sanitization / parameterized queries.",
                "input": "POST /api/v1/auth/login\nPayload: { \"email\": \"' OR 1=1; --\", \"password\": \"password123\" }",
                "expected": "HTTP 401 Unauthorized or HTTP 400 Bad Request",
                "reasoning": "Ensures authentication statements are parameterized and cannot be bypassed via input manipulation.",
                "severity": "critical"
            },
            {
                "id": "TC-05",
                "title": "Brute Force Threshold and Rate Limiter",
                "type": "security",
                "description": "Submits 20 concurrent failed requests to verify rate limits activate.",
                "input": "POST /api/v1/auth/login (20 consecutive requests)",
                "expected": "HTTP 429 Too Many Requests\nHeader: Retry-After: 900",
                "reasoning": "Protects authentication services against dictionary and brute-force cracking scripts.",
                "severity": "high"
            },
            {
                "id": "TC-06",
                "title": "SQL/NoSQL Payload in Password Input",
                "type": "security",
                "description": "Sends a NoSQL query selector injection payload (e.g., $gt) in password field.",
                "input": "POST /api/v1/auth/login\nPayload: { \"email\": \"user@example.com\", \"password\": { \"$gt\": \"\" } }",
                "expected": "HTTP 400 Bad Request or HTTP 401 Unauthorized",
                "reasoning": "Prevents NoSQL database queries from matching records dynamically without password string verification.",
                "severity": "high"
            },
            {
                "id": "TC-07",
                "title": "Unicode Characters in User Email",
                "type": "edge_case",
                "description": "Checks handling of non-ASCII unicode characters inside local email parts.",
                "input": "POST /api/v1/auth/login\nPayload: { \"email\": \"TéstÛsér@ëxample.com\", \"password\": \"SecurePass123!\" }",
                "expected": "HTTP 400 Bad Request or HTTP 401 Unauthorized",
                "reasoning": "Verifies character decoding libraries do not trigger internal server errors (500) when handling special encodings.",
                "severity": "low"
            },
            {
                "id": "TC-08",
                "title": "Extremely Large Email Address (Buffer Boundary)",
                "type": "edge_case",
                "description": "Submits an email payload of 10,000 characters to check buffer and memory bounds.",
                "input": "POST /api/v1/auth/login\nPayload: { \"email\": \"" + "a"*9989 + "@test.com\", \"password\": \"SecurePass123!\" }",
                "expected": "HTTP 400 Bad Request",
                "reasoning": "Assures the server web server or load balancer caps requests size rather than crashing with stack overflow.",
                "severity": "medium"
            }
        ],
        "export_snippets": {
            "pytest": """import pytest
import requests

BASE_URL = "http://localhost:8000/api/v1"

def test_login_success():
    payload = {
        "email": "qa_tester@example.com",
        "password": "SecurePass123!"
    }
    response = requests.post(f"{BASE_URL}/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "token" in data
    assert data["user"]["role"] == "admin"

def test_login_invalid_password():
    payload = {
        "email": "qa_tester@example.com",
        "password": "WrongPassword!"
    }
    response = requests.post(f"{BASE_URL}/auth/login", json=payload)
    assert response.status_code == 401
""",
            "jest": """const request = require('supertest');
const app = 'http://localhost:8000/api/v1';

describe('POST /auth/login', () => {
  it('should authenticate users with valid credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'qa_tester@example.com',
        password: 'SecurePass123!'
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  it('should return 401 for incorrect passwords', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({
        email: 'qa_tester@example.com',
        password: 'WrongPassword!'
      });
    expect(res.statusCode).toEqual(401);
  });
});
""",
            "cypress": """describe('Login Endpoint UI/API flow', () => {
  it('sends login request and asserts token response', () => {
    cy.request({
      method: 'POST',
      url: 'http://localhost:8000/api/v1/auth/login',
      body: {
        email: 'qa_tester@example.com',
        password: 'SecurePass123!'
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property('token');
      expect(response.body.user.role).to.eq('admin');
    });
  });
});
""",
            "postman": """{
  "info": {
    "name": "Auth API Login Tests",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Login Success",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\\n  \\\"email\\\": \\\"qa_tester@example.com\\\",\\n  \\\"password\\\": \\\"SecurePass123!\\\"\\n}"
        },
        "url": "http://localhost:8000/api/v1/auth/login"
      },
      "event": [
        {
          "listen": "test",
          "script": {
            "exec": [
              "pm.test('Status code is 200', function () { pm.response.to.have.status(200); });",
              "pm.test('Token is returned', function () { pm.expect(pm.response.json().token).to.not.be.undefined; });"
            ]
          }
        }
      ]
    }
  ]
}"""
        }
    },
    "payment_api": {
        "summary": "AI successfully generated 8 test cases for Payment API. Coverage score is high (84%), with idempotency validation verified.",
        "coverage": {
            "functional": 90,
            "security": 78,
            "edge_case": 85,
            "regression": 82
        },
        "confidence": {
            "test_confidence": 91,
            "risk_confidence": 85,
            "coverage_confidence": 89
        },
        "risks": [
            {
                "id": "RISK-01",
                "title": "Idempotency Race Conditions",
                "description": "If double-clicking orders occurs rapidly (under 50ms), concurrent backend worker threads might double charge before idempotency key cache locks.",
                "severity": "high",
                "mitigation": "Use Redis distributed locking (`SETNX` or Redlock) on key prefix 'idempotency:pm_key' prior to transaction processing."
            },
            {
                "id": "RISK-02",
                "title": "Missing Currency Boundary Verification",
                "description": "Passing unsupported currencies (like JPY) might cause external API failures or invalid floating currency conversions.",
                "severity": "medium",
                "mitigation": "Strictly check currency string matches USD, EUR, GBP before parsing Stripe payloads."
            }
        ],
        "test_cases": [
            {
                "id": "TC-01",
                "title": "Valid Charge with Authorized Amount",
                "type": "functional",
                "description": "Processes charge with currency USD, valid amount ($15.00), and mock payment_method_id.",
                "input": "POST /api/v2/payments/charge\nHeader: X-Idempotency-Key: id_key_001\nPayload: { \"amount\": 15.00, \"currency\": \"USD\", \"payment_method_id\": \"pm_charge_v2\", \"capture\": true }",
                "expected": "HTTP 200 OK\nBody: { \"status\": \"succeeded\", \"transaction_id\": \"ch_92911\", \"amount\": 15.00 }",
                "reasoning": "Validates the primary checkout path operates successfully and records transaction correctly.",
                "severity": "critical"
            },
            {
                "id": "TC-02",
                "title": "Under Minimum Processing Limit",
                "type": "negative",
                "description": "Sends request with amount = 0.35, which is lower than the 0.50 threshold.",
                "input": "POST /api/v2/payments/charge\nPayload: { \"amount\": 0.35, \"currency\": \"USD\", \"payment_method_id\": \"pm_charge_v2\", \"capture\": true }",
                "expected": "HTTP 400 Bad Request\nBody: { \"detail\": \"Amount must be greater than 0.50 USD\" }",
                "reasoning": "Ensures transaction processing blocks unprofitable micro-charges which fail payment processor limits.",
                "severity": "high"
            },
            {
                "id": "TC-03",
                "title": "Unsupported Currency Rejection",
                "type": "negative",
                "description": "Submits CAD currency to verify rejection of currencies not USD, EUR, GBP.",
                "input": "POST /api/v2/payments/charge\nPayload: { \"amount\": 20.00, \"currency\": \"CAD\", \"payment_method_id\": \"pm_charge_v2\" }",
                "expected": "HTTP 400 Bad Request\nBody: { \"detail\": \"Currency CAD not supported\" }",
                "reasoning": "Protects ledger from untracked FX volatility in currencies without merchant processing agreements.",
                "severity": "medium"
            },
            {
                "id": "TC-04",
                "title": "Duplicate Submission with Idempotency Key",
                "type": "edge_case",
                "description": "Submits two matching charge requests with the identical X-Idempotency-Key within 5 seconds.",
                "input": "POST /api/v2/payments/charge\nHeader: X-Idempotency-Key: test_key_99\n(Submits two identical requests)",
                "expected": "Request 1: HTTP 200 OK\nRequest 2: HTTP 200 OK (Contains identical body and transaction ID)",
                "reasoning": "Prevents double charges due to user double-clicking buttons or network retry cycles.",
                "severity": "critical"
            },
            {
                "id": "TC-05",
                "title": "Unauthorized Header Bypass (Missing Idempotency)",
                "type": "security",
                "description": "Submits payment charge without X-Idempotency-Key header.",
                "input": "POST /api/v2/payments/charge\nPayload: { \"amount\": 15.00, \"currency\": \"USD\", \"payment_method_id\": \"pm_charge_v2\" }",
                "expected": "HTTP 400 Bad Request\nBody: { \"detail\": \"Missing required X-Idempotency-Key header\" }",
                "reasoning": "Enforces reliability policies across critical financial endpoints.",
                "severity": "high"
            },
            {
                "id": "TC-06",
                "title": "SQL Injection in Payment Method ID",
                "type": "security",
                "description": "Injects SQL escaping strings in payment_method_id property.",
                "input": "POST /api/v2/payments/charge\nPayload: { \"amount\": 15.00, \"currency\": \"USD\", \"payment_method_id\": \"pm_xxxx'; DROP TABLE payments; --\" }",
                "expected": "HTTP 400 Bad Request or HTTP 404 Not Found",
                "reasoning": "Ensures external gateway payload tokens are validated against schema regex prior to database access.",
                "severity": "critical"
            },
            {
                "id": "TC-07",
                "title": "Decimal Float Rounding Precision",
                "type": "edge_case",
                "description": "Sends fractional currency (e.g. 15.0051) to verify precision rounding handling.",
                "input": "POST /api/v2/payments/charge\nPayload: { \"amount\": 15.0051, \"currency\": \"USD\", \"payment_method_id\": \"pm_charge_v2\" }",
                "expected": "HTTP 400 Bad Request or HTTP 200 (Rounded to 15.01)",
                "reasoning": "Prevents rounding discrepancy issues which cause accounting audits to fall out of balance.",
                "severity": "low"
            },
            {
                "id": "TC-08",
                "title": "Negative and Zero Payment Amount",
                "type": "edge_case",
                "description": "Submits payload with negative values or 0.00 to verify check constraint filters.",
                "input": "POST /api/v2/payments/charge\nPayload: { \"amount\": -10.00, \"currency\": \"USD\", \"payment_method_id\": \"pm_charge_v2\" }",
                "expected": "HTTP 400 Bad Request",
                "reasoning": "Blocks fraudulent attempts to trigger reverse ledger payouts through standard invoice requests.",
                "severity": "high"
            }
        ],
        "export_snippets": {
            "pytest": """import pytest
import requests

BASE_URL = "http://localhost:8000/api/v2"

def test_charge_success():
    headers = {"X-Idempotency-Key": "test_idemp_1"}
    payload = {
        "amount": 25.50,
        "currency": "USD",
        "payment_method_id": "pm_charge_v2",
        "capture": True
    }
    response = requests.post(f"{BASE_URL}/payments/charge", json=payload, headers=headers)
    assert response.status_code == 200
    assert response.json()["status"] == "succeeded"

def test_charge_idempotency():
    headers = {"X-Idempotency-Key": "test_idemp_duplicate"}
    payload = {"amount": 10.00, "currency": "USD", "payment_method_id": "pm_charge_v2"}
    
    res1 = requests.post(f"{BASE_URL}/payments/charge", json=payload, headers=headers)
    res2 = requests.post(f"{BASE_URL}/payments/charge", json=payload, headers=headers)
    
    assert res1.json()["transaction_id"] == res2.json()["transaction_id"]
""",
            "jest": """const request = require('supertest');
const app = 'http://localhost:8000/api/v2';

describe('Payments API Idempotency & Limits', () => {
  it('prevents duplicate charges via idempotency headers', async () => {
    const key = `key-${Date.now()}`;
    const payload = { amount: 15.0, currency: 'USD', payment_method_id: 'pm_charge_v2' };
    
    const [res1, res2] = await Promise.all([
      request(app).post('/payments/charge').set('X-Idempotency-Key', key).send(payload),
      request(app).post('/payments/charge').set('X-Idempotency-Key', key).send(payload)
    ]);
    
    expect(res1.body.transaction_id).toEqual(res2.body.transaction_id);
  });
});
""",
            "postman": """{
  "info": {
    "name": "Payments API Suite",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Minimum Amount Validation Check",
      "request": {
        "method": "POST",
        "header": [
          {"key": "Content-Type", "value": "application/json"},
          {"key": "X-Idempotency-Key", "value": "{{$randomUUID}}"}
        ],
        "body": {
          "mode": "raw",
          "raw": "{\\n  \\\"amount\\\": 0.10,\\n  \\\"currency\\\": \\\"USD\\\",\\n  \\\"payment_method_id\\\": \\\"pm_charge_v2\\\"\\n}"
        },
        "url": "http://localhost:8000/api/v2/payments/charge"
      }
    }
  ]
}"""
        }
    }
}
# Fallback generator for other templates dynamically generated
def get_mock_result(template_key: str) -> dict:
    if template_key in MOCK_GENERATIONS:
        return MOCK_GENERATIONS[template_key]
    
    # Generic mock builder for templates not predefined in list
    return {
        "summary": f"AI generated mock results for {template_key.replace('_', ' ').capitalize()}.",
        "coverage": {
            "functional": 80,
            "security": 70,
            "edge_case": 75,
            "regression": 72
        },
        "confidence": {
            "test_confidence": 85,
            "risk_confidence": 80,
            "coverage_confidence": 87
        },
        "risks": [
            {
                "id": "RISK-GEN-01",
                "title": "General Security Validation Gap",
                "description": "Standard sanitization of parameter items was not explicitly set in input specifications.",
                "severity": "high",
                "mitigation": "Ensure parameter items are strictly type-validated at the router boundary."
            }
        ],
        "test_cases": [
            {
                "id": "TC-GEN-01",
                "title": "Valid Happy Path Scenario",
                "type": "functional",
                "description": "Tests full operation under standard baseline values.",
                "input": "Generic Input payload with standardized values.",
                "expected": "HTTP 200 OK / Success response.",
                "reasoning": "Validates application logic returns matching outcomes for standard queries.",
                "severity": "critical"
            },
            {
                "id": "TC-GEN-02",
                "title": "Missing Authorization Handlers",
                "type": "security",
                "description": "Submits calls without cookies or Bearer Authorization headers.",
                "input": "Unauthenticated headers request.",
                "expected": "HTTP 401 Unauthorized or HTTP 403 Forbidden.",
                "reasoning": "Prevents data leakage or cross-tenant query bypass.",
                "severity": "critical"
            },
            {
                "id": "TC-GEN-03",
                "title": "Boundary Input Overflow Attempt",
                "type": "edge_case",
                "description": "Passes extremely large inputs to parameters to analyze buffer response.",
                "input": "Buffer overflows payloads.",
                "expected": "HTTP 400 Bad Request or server reject.",
                "reasoning": "Prevents memory depletion vectors or standard service interruption loops.",
                "severity": "high"
            }
        ],
        "export_snippets": {
            "pytest": """def test_generic_suite():
    assert True
""",
            "jest": """test('generic assertion', () => {
  expect(true).toBe(true);
});
"""
        }
    }
