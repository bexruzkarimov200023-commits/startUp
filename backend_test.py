#!/usr/bin/env python3
"""
Backend API Test Suite for Fermer Agro Platform
Tests all endpoints as specified in the review request
"""

import requests
import json
import sys
from urllib.parse import quote

# Base URL from .env: NEXT_PUBLIC_BASE_URL
BASE_URL = "https://agro-ecosystem-6.preview.emergentagent.com/api"

def print_test(name, passed, details=""):
    """Print test result"""
    status = "✅ PASS" if passed else "❌ FAIL"
    print(f"{status}: {name}")
    if details:
        print(f"   {details}")
    print()

def test_health_check():
    """Test 1: GET /api - health check"""
    try:
        response = requests.get(BASE_URL, timeout=10)
        data = response.json()
        
        passed = (
            response.status_code == 200 and
            data.get('ok') == True and
            data.get('name') == 'Fermer API'
        )
        
        print_test(
            "Health Check (GET /api)",
            passed,
            f"Status: {response.status_code}, Response: {data}"
        )
        return passed
    except Exception as e:
        print_test("Health Check (GET /api)", False, f"Error: {str(e)}")
        return False

def test_seed():
    """Test 2: POST /api/seed - reseed 30 listings"""
    try:
        response = requests.post(f"{BASE_URL}/seed", json={}, timeout=10)
        data = response.json()
        
        passed = (
            response.status_code == 200 and
            data.get('ok') == True and
            data.get('seeded') == 30
        )
        
        print_test(
            "Seed Endpoint (POST /api/seed)",
            passed,
            f"Status: {response.status_code}, Seeded: {data.get('seeded')}"
        )
        return passed
    except Exception as e:
        print_test("Seed Endpoint (POST /api/seed)", False, f"Error: {str(e)}")
        return False

def test_get_listings():
    """Test 3: GET /api/listings - should return 30 listings"""
    try:
        response = requests.get(f"{BASE_URL}/listings", timeout=10)
        data = response.json()
        
        items = data.get('items', [])
        passed = (
            response.status_code == 200 and
            len(items) == 30 and
            'total' in data
        )
        
        print_test(
            "Get All Listings (GET /api/listings)",
            passed,
            f"Status: {response.status_code}, Count: {len(items)}, Total: {data.get('total')}"
        )
        return passed, items
    except Exception as e:
        print_test("Get All Listings (GET /api/listings)", False, f"Error: {str(e)}")
        return False, []

def test_filter_by_category():
    """Test 4: GET /api/listings?category=grain"""
    try:
        response = requests.get(f"{BASE_URL}/listings?category=grain", timeout=10)
        data = response.json()
        
        items = data.get('items', [])
        all_grain = all(item.get('category') == 'grain' for item in items)
        passed = response.status_code == 200 and len(items) > 0 and all_grain
        
        print_test(
            "Filter by Category (GET /api/listings?category=grain)",
            passed,
            f"Status: {response.status_code}, Count: {len(items)}, All grain: {all_grain}"
        )
        return passed
    except Exception as e:
        print_test("Filter by Category", False, f"Error: {str(e)}")
        return False

def test_filter_by_region():
    """Test 5: GET /api/listings?region=Buxoro"""
    try:
        region = "Buxoro"
        encoded_region = quote(region)
        response = requests.get(f"{BASE_URL}/listings?region={encoded_region}", timeout=10)
        data = response.json()
        
        items = data.get('items', [])
        all_buxoro = all(item.get('region') == region for item in items)
        passed = response.status_code == 200 and len(items) > 0 and all_buxoro
        
        print_test(
            "Filter by Region (GET /api/listings?region=Buxoro)",
            passed,
            f"Status: {response.status_code}, Count: {len(items)}, All Buxoro: {all_buxoro}"
        )
        return passed
    except Exception as e:
        print_test("Filter by Region", False, f"Error: {str(e)}")
        return False

def test_filter_by_type():
    """Test 6: GET /api/listings?type=sell"""
    try:
        response = requests.get(f"{BASE_URL}/listings?type=sell", timeout=10)
        data = response.json()
        
        items = data.get('items', [])
        all_sell = all(item.get('type') == 'sell' for item in items)
        passed = response.status_code == 200 and len(items) > 0 and all_sell
        
        print_test(
            "Filter by Type (GET /api/listings?type=sell)",
            passed,
            f"Status: {response.status_code}, Count: {len(items)}, All sell: {all_sell}"
        )
        return passed
    except Exception as e:
        print_test("Filter by Type", False, f"Error: {str(e)}")
        return False

def test_search():
    """Test 7: GET /api/listings?search=pomidor"""
    try:
        response = requests.get(f"{BASE_URL}/listings?search=pomidor", timeout=10)
        data = response.json()
        
        items = data.get('items', [])
        has_pomidor = any('pomidor' in item.get('title', '').lower() or 'pomidor' in item.get('description', '').lower() for item in items)
        passed = response.status_code == 200 and len(items) > 0 and has_pomidor
        
        print_test(
            "Search (GET /api/listings?search=pomidor)",
            passed,
            f"Status: {response.status_code}, Count: {len(items)}, Has pomidor: {has_pomidor}"
        )
        return passed
    except Exception as e:
        print_test("Search", False, f"Error: {str(e)}")
        return False

def test_sorting():
    """Test 8: GET /api/listings?sort=price_asc and price_desc"""
    try:
        # Test price_asc
        response_asc = requests.get(f"{BASE_URL}/listings?sort=price_asc", timeout=10)
        data_asc = response_asc.json()
        items_asc = data_asc.get('items', [])
        
        # Test price_desc
        response_desc = requests.get(f"{BASE_URL}/listings?sort=price_desc", timeout=10)
        data_desc = response_desc.json()
        items_desc = data_desc.get('items', [])
        
        # Check if sorted correctly
        prices_asc = [item.get('price', 0) for item in items_asc[:5]]
        prices_desc = [item.get('price', 0) for item in items_desc[:5]]
        
        is_asc_sorted = prices_asc == sorted(prices_asc)
        is_desc_sorted = prices_desc == sorted(prices_desc, reverse=True)
        
        passed = (
            response_asc.status_code == 200 and
            response_desc.status_code == 200 and
            is_asc_sorted and is_desc_sorted
        )
        
        print_test(
            "Sorting (price_asc and price_desc)",
            passed,
            f"Asc sorted: {is_asc_sorted}, Desc sorted: {is_desc_sorted}"
        )
        return passed
    except Exception as e:
        print_test("Sorting", False, f"Error: {str(e)}")
        return False

def test_get_single_listing(listing_id):
    """Test 9: GET /api/listings/:id - get single listing and increment views"""
    try:
        # Get initial views
        response1 = requests.get(f"{BASE_URL}/listings/{listing_id}", timeout=10)
        data1 = response1.json()
        item1 = data1.get('item', {})
        views1 = item1.get('views', 0)
        
        # Get again to increment views
        response2 = requests.get(f"{BASE_URL}/listings/{listing_id}", timeout=10)
        data2 = response2.json()
        item2 = data2.get('item', {})
        views2 = item2.get('views', 0)
        
        passed = (
            response1.status_code == 200 and
            response2.status_code == 200 and
            views2 == views1 + 1
        )
        
        print_test(
            "Get Single Listing (GET /api/listings/:id)",
            passed,
            f"Status: {response1.status_code}, Views incremented: {views1} -> {views2}"
        )
        return passed
    except Exception as e:
        print_test("Get Single Listing", False, f"Error: {str(e)}")
        return False

def test_create_listing():
    """Test 10: POST /api/listings - create new listing"""
    try:
        new_listing = {
            "title": "Test wheat",
            "price": 5000000,
            "category": "grain",
            "region": "Toshkent shahri",
            "contactName": "Test User",
            "contactPhone": "+998901234567",
            "description": "Test",
            "quantity": 1,
            "unit": "ton",
            "type": "sell"
        }
        
        response = requests.post(f"{BASE_URL}/listings", json=new_listing, timeout=10)
        data = response.json()
        
        item = data.get('item', {})
        passed = (
            response.status_code == 201 and
            item.get('title') == new_listing['title'] and
            item.get('price') == new_listing['price'] and
            'id' in item
        )
        
        print_test(
            "Create Listing (POST /api/listings)",
            passed,
            f"Status: {response.status_code}, Created ID: {item.get('id')}"
        )
        return passed, item.get('id')
    except Exception as e:
        print_test("Create Listing", False, f"Error: {str(e)}")
        return False, None

def test_create_listing_missing_fields():
    """Test 11: POST /api/listings with missing fields - should return 400"""
    try:
        incomplete_listing = {
            "title": "Test",
            "price": 1000
            # Missing required fields: category, region, contactName, contactPhone
        }
        
        response = requests.post(f"{BASE_URL}/listings", json=incomplete_listing, timeout=10)
        data = response.json()
        
        passed = (
            response.status_code == 400 and
            'error' in data
        )
        
        print_test(
            "Create Listing with Missing Fields (POST /api/listings)",
            passed,
            f"Status: {response.status_code}, Error: {data.get('error')}"
        )
        return passed
    except Exception as e:
        print_test("Create Listing with Missing Fields", False, f"Error: {str(e)}")
        return False

def test_delete_listing(listing_id):
    """Test 12: DELETE /api/listings/:id"""
    try:
        response = requests.delete(f"{BASE_URL}/listings/{listing_id}", timeout=10)
        data = response.json()
        
        passed = (
            response.status_code == 200 and
            data.get('deleted') == 1
        )
        
        print_test(
            "Delete Listing (DELETE /api/listings/:id)",
            passed,
            f"Status: {response.status_code}, Deleted: {data.get('deleted')}"
        )
        return passed
    except Exception as e:
        print_test("Delete Listing", False, f"Error: {str(e)}")
        return False

def test_get_stats():
    """Test 13: GET /api/stats"""
    try:
        response = requests.get(f"{BASE_URL}/stats", timeout=10)
        data = response.json()
        
        passed = (
            response.status_code == 200 and
            'listings' in data and
            'regions' in data and
            'farmers' in data and
            'deals' in data
        )
        
        print_test(
            "Get Stats (GET /api/stats)",
            passed,
            f"Status: {response.status_code}, Stats: {data}"
        )
        return passed
    except Exception as e:
        print_test("Get Stats", False, f"Error: {str(e)}")
        return False

def test_ai_chat_multiturn():
    """Test 14: POST /api/ai/chat - multi-turn chat test"""
    try:
        session_id = "test-multiturn-1"
        
        # First message
        msg1 = {
            "sessionId": session_id,
            "message": "Salom, men bug'doy ekmoqchiman",
            "lang": "uz"
        }
        response1 = requests.post(f"{BASE_URL}/ai/chat", json=msg1, timeout=30)
        data1 = response1.json()
        
        # Second message (should reference wheat context)
        msg2 = {
            "sessionId": session_id,
            "message": "Qaysi viloyatda eng yaxshi?",
            "lang": "uz"
        }
        response2 = requests.post(f"{BASE_URL}/ai/chat", json=msg2, timeout=30)
        data2 = response2.json()
        
        # Check if responses are valid
        passed = (
            response1.status_code == 200 and
            response2.status_code == 200 and
            'reply' in data1 and
            'reply' in data2 and
            'sessionId' in data1 and
            'sessionId' in data2 and
            len(data1.get('reply', '')) > 10 and
            len(data2.get('reply', '')) > 10
        )
        
        print_test(
            "AI Chat Multi-turn (POST /api/ai/chat)",
            passed,
            f"Status: {response1.status_code}, {response2.status_code}, Reply1 length: {len(data1.get('reply', ''))}, Reply2 length: {len(data2.get('reply', ''))}"
        )
        return passed, session_id
    except Exception as e:
        print_test("AI Chat Multi-turn", False, f"Error: {str(e)}")
        return False, None

def test_get_chat_history(session_id):
    """Test 15: GET /api/ai/messages/:sessionId - should return chat history"""
    try:
        response = requests.get(f"{BASE_URL}/ai/messages/{session_id}", timeout=10)
        data = response.json()
        
        messages = data.get('messages', [])
        passed = (
            response.status_code == 200 and
            len(messages) >= 4  # At least 2 user + 2 assistant messages
        )
        
        print_test(
            "Get Chat History (GET /api/ai/messages/:sessionId)",
            passed,
            f"Status: {response.status_code}, Message count: {len(messages)}"
        )
        return passed
    except Exception as e:
        print_test("Get Chat History", False, f"Error: {str(e)}")
        return False

def test_ai_chat_multilang():
    """Test 16: POST /api/ai/chat with lang:'ru' and 'en'"""
    try:
        # Test Russian
        msg_ru = {
            "sessionId": "test-lang-ru",
            "message": "Как выращивать пшеницу?",
            "lang": "ru"
        }
        response_ru = requests.post(f"{BASE_URL}/ai/chat", json=msg_ru, timeout=30)
        data_ru = response_ru.json()
        
        # Test English
        msg_en = {
            "sessionId": "test-lang-en",
            "message": "How to grow wheat?",
            "lang": "en"
        }
        response_en = requests.post(f"{BASE_URL}/ai/chat", json=msg_en, timeout=30)
        data_en = response_en.json()
        
        passed = (
            response_ru.status_code == 200 and
            response_en.status_code == 200 and
            'reply' in data_ru and
            'reply' in data_en and
            len(data_ru.get('reply', '')) > 10 and
            len(data_en.get('reply', '')) > 10
        )
        
        print_test(
            "AI Chat Multi-language (ru and en)",
            passed,
            f"Status: {response_ru.status_code}, {response_en.status_code}, RU reply length: {len(data_ru.get('reply', ''))}, EN reply length: {len(data_en.get('reply', ''))}"
        )
        return passed
    except Exception as e:
        print_test("AI Chat Multi-language", False, f"Error: {str(e)}")
        return False

def test_ai_chat_empty_message():
    """Test 17: POST /api/ai/chat with empty message - should return 400"""
    try:
        msg = {
            "sessionId": "test-empty",
            "message": "",
            "lang": "uz"
        }
        response = requests.post(f"{BASE_URL}/ai/chat", json=msg, timeout=10)
        data = response.json()
        
        passed = (
            response.status_code == 400 and
            'error' in data
        )
        
        print_test(
            "AI Chat Empty Message (POST /api/ai/chat)",
            passed,
            f"Status: {response.status_code}, Error: {data.get('error')}"
        )
        return passed
    except Exception as e:
        print_test("AI Chat Empty Message", False, f"Error: {str(e)}")
        return False

def main():
    """Run all tests"""
    print("=" * 80)
    print("FERMER AGRO PLATFORM - BACKEND API TEST SUITE")
    print("=" * 80)
    print()
    
    results = []
    
    # Test 1: Health check
    results.append(test_health_check())
    
    # Test 2: Seed
    results.append(test_seed())
    
    # Test 3: Get all listings
    passed, listings = test_get_listings()
    results.append(passed)
    
    # Get a listing ID for later tests
    listing_id = listings[0].get('id') if listings else None
    
    # Test 4-8: Filters and sorting
    results.append(test_filter_by_category())
    results.append(test_filter_by_region())
    results.append(test_filter_by_type())
    results.append(test_search())
    results.append(test_sorting())
    
    # Test 9: Get single listing
    if listing_id:
        results.append(test_get_single_listing(listing_id))
    else:
        print_test("Get Single Listing", False, "No listing ID available")
        results.append(False)
    
    # Test 10-11: Create listing
    passed, new_id = test_create_listing()
    results.append(passed)
    results.append(test_create_listing_missing_fields())
    
    # Test 12: Delete listing
    if new_id:
        results.append(test_delete_listing(new_id))
    else:
        print_test("Delete Listing", False, "No listing ID to delete")
        results.append(False)
    
    # Test 13: Stats
    results.append(test_get_stats())
    
    # Test 14-15: AI Chat multi-turn
    passed, session_id = test_ai_chat_multiturn()
    results.append(passed)
    if session_id:
        results.append(test_get_chat_history(session_id))
    else:
        print_test("Get Chat History", False, "No session ID available")
        results.append(False)
    
    # Test 16-17: AI Chat additional tests
    results.append(test_ai_chat_multilang())
    results.append(test_ai_chat_empty_message())
    
    # Summary
    print("=" * 80)
    print("TEST SUMMARY")
    print("=" * 80)
    passed_count = sum(results)
    total_count = len(results)
    print(f"Passed: {passed_count}/{total_count}")
    print(f"Failed: {total_count - passed_count}/{total_count}")
    print()
    
    if passed_count == total_count:
        print("✅ ALL TESTS PASSED!")
        return 0
    else:
        print("❌ SOME TESTS FAILED")
        return 1

if __name__ == "__main__":
    sys.exit(main())
