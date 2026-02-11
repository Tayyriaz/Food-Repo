"""
Simple script to test if the application flow is working correctly.
Run this after starting the server to verify everything is connected.
"""
import requests
import sys

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("1. Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("   ✅ Health check passed")
            return True
        else:
            print(f"   ❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Health check error: {e}")
        print("   Make sure the server is running!")
        return False

def test_api_docs():
    """Test API docs endpoint"""
    print("2. Testing API docs...")
    try:
        response = requests.get(f"{BASE_URL}/docs")
        if response.status_code == 200:
            print("   ✅ API docs accessible")
            return True
        else:
            print(f"   ❌ API docs failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ API docs error: {e}")
        return False

def test_frontend():
    """Test frontend serving"""
    print("3. Testing frontend serving...")
    try:
        response = requests.get(f"{BASE_URL}/")
        if response.status_code == 200 and "Ghar Ka Khana" in response.text:
            print("   ✅ Frontend index.html served")
            return True
        else:
            print(f"   ❌ Frontend serving failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Frontend error: {e}")
        return False

def test_static_files():
    """Test static file serving"""
    print("4. Testing static files...")
    try:
        # Test CSS
        response = requests.get(f"{BASE_URL}/css/style.css")
        if response.status_code == 200:
            print("   ✅ CSS files accessible")
        else:
            print(f"   ⚠️  CSS files: {response.status_code}")
        
        # Test JS
        response = requests.get(f"{BASE_URL}/js/api.js")
        if response.status_code == 200:
            print("   ✅ JS files accessible")
            return True
        else:
            print(f"   ⚠️  JS files: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Static files error: {e}")
        return False

def test_menu_api():
    """Test menu API endpoint"""
    print("5. Testing menu API...")
    try:
        response = requests.get(f"{BASE_URL}/menu/get")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Menu API working ({len(data)} items)")
            return True
        else:
            print(f"   ⚠️  Menu API: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ⚠️  Menu API error: {e}")
        return False

def test_auth_api():
    """Test auth API endpoint"""
    print("6. Testing auth API...")
    try:
        # Test with invalid credentials (should fail gracefully)
        response = requests.post(
            f"{BASE_URL}/auth/login",
            json={"email": "test@test.com", "password": "wrong"}
        )
        if response.status_code in [401, 400]:
            print("   ✅ Auth API responding (expected failure)")
            return True
        else:
            print(f"   ⚠️  Auth API: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ⚠️  Auth API error: {e}")
        return False

def main():
    print("=" * 50)
    print("Application Flow Test")
    print("=" * 50)
    print()
    
    results = []
    results.append(test_health())
    results.append(test_api_docs())
    results.append(test_frontend())
    results.append(test_static_files())
    results.append(test_menu_api())
    results.append(test_auth_api())
    
    print()
    print("=" * 50)
    passed = sum(results)
    total = len(results)
    print(f"Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("✅ All tests passed! Flow is working correctly.")
        print("\nNext steps:")
        print("  1. Open http://localhost:8000 in browser")
        print("  2. Login: admin@gharkakhana.com / admin123")
        print("  3. Test menu, cart, and checkout")
    else:
        print("⚠️  Some tests failed. Check the errors above.")
        print("\nTroubleshooting:")
        print("  1. Make sure server is running: run_local.bat")
        print("  2. Check database connection")
        print("  3. Verify all files are in place")
    
    print("=" * 50)
    
    return 0 if passed == total else 1

if __name__ == "__main__":
    sys.exit(main())
