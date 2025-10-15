import os

required_files = [
    'app/__init__.py',
    'app/models/__init__.py',
    'app/models/user.py',
    'app/models/message.py',
    'app/routes/__init__.py',
    'app/routes/auth.py',
    'app/routes/users.py',
    'app/routes/messages.py',
    'app/routes/chat.py',
    'app/utils/__init__.py',
    'app/utils/translator.py',
    'config.py',
    'run.py',
    '.env'
]

print("Checking file structure...\n")
missing_files = []
existing_files = []

for file in required_files:
    if os.path.exists(file):
        print(f"✓ {file}")
        existing_files.append(file)
    else:
        print(f"✗ MISSING: {file}")
        missing_files.append(file)

print(f"\n{'='*50}")
print(f"Existing: {len(existing_files)}/{len(required_files)}")
print(f"Missing: {len(missing_files)}")

if missing_files:
    print(f"\n Missing files:")
    for file in missing_files:
        print(f"   - {file}")
    print("\nPlease create these files before running the app.")
else:
    print("\nAll files present! You can run: python run.py")