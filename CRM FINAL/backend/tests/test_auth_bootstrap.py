import pytest
from httpx import AsyncClient
from sqlalchemy import select
from app.models.user import User

@pytest.mark.asyncio
async def test_first_run_bootstrap(client: AsyncClient, db_session):
    # 1. Register first user (should become admin)
    res1 = await client.post("/api/v1/auth/register", json={
        "username": "bootstrap_admin",
        "email": "admin@example.com",
        "password": "Password123!",
        "full_name": "Bootstrap Admin"
    })
    assert res1.status_code == 201
    data1 = res1.json()
    assert data1["user"]["role"] == "admin"
    
    # Verify in DB
    stmt = select(User).where(User.username == "bootstrap_admin")
    user1 = (await db_session.execute(stmt)).scalar_one()
    assert user1.role == "admin"
    
    # 2. Register second user (should become agent)
    res2 = await client.post("/api/v1/auth/register", json={
        "username": "bootstrap_agent",
        "email": "agent@example.com",
        "password": "Password123!",
        "full_name": "Bootstrap Agent"
    })
    assert res2.status_code == 201
    data2 = res2.json()
    assert data2["user"]["role"] == "agent"
    
    # Verify in DB
    stmt = select(User).where(User.username == "bootstrap_agent")
    user2 = (await db_session.execute(stmt)).scalar_one()
    assert user2.role == "agent"

    # 3. Register third user with explicit 'role': 'admin' in payload (should be ignored and become agent)
    res3 = await client.post("/api/v1/auth/register", json={
        "username": "bootstrap_agent_two",
        "email": "agent_two@example.com",
        "password": "Password123!",
        "full_name": "Sneaky Agent",
        "role": "admin"
    })
    assert res3.status_code == 201
    data3 = res3.json()
    assert data3["user"]["role"] == "agent"
    
    # Verify in DB
    stmt = select(User).where(User.username == "bootstrap_agent_two")
    user3 = (await db_session.execute(stmt)).scalar_one()
    assert user3.role == "agent"

@pytest.mark.asyncio
async def test_password_rotation_and_resets(client: AsyncClient, db_session):
    # 1. Login as bootstrap_admin
    login_res = await client.post("/api/v1/auth/login", json={
        "username": "bootstrap_admin",
        "password": "Password123!"
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Test self password change with incorrect current password
    change_res_fail = await client.post("/api/v1/auth/change-password", json={
        "current_password": "wrongpassword",
        "new_password": "NewPassword123!"
    }, headers=admin_headers)
    assert change_res_fail.status_code == 400
    assert change_res_fail.json()["error"]["code"] == "CRM-AUTH-008"
    
    # 3. Test self password change with correct current password
    change_res_ok = await client.post("/api/v1/auth/change-password", json={
        "current_password": "Password123!",
        "new_password": "NewPassword123!"
    }, headers=admin_headers)
    assert change_res_ok.status_code == 200
    
    # Verify login with new password works
    login_res_new = await client.post("/api/v1/auth/login", json={
        "username": "bootstrap_admin",
        "password": "NewPassword123!"
    })
    assert login_res_new.status_code == 200
    
    # Update headers with new token
    new_token = login_res_new.json()["access_token"]
    new_admin_headers = {"Authorization": f"Bearer {new_token}"}
    
    # 4. Admin password reset sets must_change_password=True for agent
    stmt = select(User).where(User.username == "bootstrap_agent")
    user = (await db_session.execute(stmt)).scalar_one()
    
    reset_res = await client.post(f"/api/v1/users/{user.id}/reset-password", json={
        "new_password": "TempPassword123!"
    }, headers=new_admin_headers)
    assert reset_res.status_code == 200
    
    # Verify in DB
    await db_session.refresh(user)
    assert user.must_change_password is True
    
    # Verify login returns must_change_password=True
    login_agent_res = await client.post("/api/v1/auth/login", json={
        "username": "bootstrap_agent",
        "password": "TempPassword123!"
    })
    assert login_agent_res.status_code == 200
    assert login_agent_res.json()["user"]["must_change_password"] is True

