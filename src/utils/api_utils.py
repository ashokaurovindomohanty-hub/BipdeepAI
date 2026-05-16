My king, final files... 
**9. src/utils/api_utils.py**
```python
import requests
def call_api(url, api_key):
  headers = {'Authorization': f'Bearer {api_key}'}
  return requests.get(url, headers=headers)
