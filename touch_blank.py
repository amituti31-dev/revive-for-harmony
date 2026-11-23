"""הגדרות ריקות ל-Harmony Touch שאופס ואין לו גיבוי: אפס מכשירים ופעילויות, ומשם מוסיפים מהקטלוג.

אחרי איפוס יצרן אין /data/resources בכלל, ועד עכשיו רק הסנכרון של Logitech יצר אותו. המבנה לפי harmony-explorations
(packages/config/src/families/harmony-touch/fromnothing.ts, MIT), שבנה ל-Touch אמיתי סט מאפס שרץ עליו:
- ארבע הרשימות ריקות (`emptyTouchLists`).
- Context: שבעת השדות שה-Touch קורא (`CONTEXT_FIELDS_READ`); SetupSession.Type = 0 הוא מה שמסמן "ההתקנה הושלמה"
  (resourcemanager.lua מחשב ממנו את isSetupComplete). AccountId- הוא מספר שהמסכים מצרפים לכתובות מסמכים — 1, כי אין חשבון.
- Settings: השורות ש-`settingsOfRows` כותב, עם ערכי `TOUCH_SETTING_DEFAULTS`; הרקע — זה של Logitech שמובנה בקושחה
  (/opt/luadraws/appscommon/asset/background/8d8f352a-…png), כך שאין תמונה לספק.
- ContentUser ו-index (etag לכל מסמך) — המבנה של מה ש-Logitech כתבו, בלי ערכים של חשבון.
**נבדק רק במבנה** עד שירוץ על Touch שאופס.
"""
import json
import uuid

from touch_config import dump

STOCK_BACKGROUND = "8d8f352a-131e-11e2-8581-b78bf89f9455.png"


def blank_files(language="en-US"):
    settings_rows = [
        ("UserImages", [], None), ("BackgroundImage", [STOCK_BACKGROUND], STOCK_BACKGROUND),
        ("TwelveHourClock", ["false"], "true"), ("ScreenBrightness", ["85"], None), ("ScreenTimeout", ["10"], None),
        ("ScreenLockFlag", ["true"], "true"), ("EditLock", ["false"], "false"), ("KeyBrightness", ["35"], "35"),
        ("AccelFlag", ["true"], "true"),
    ]
    docs = {
        "ActivityList.json": {"Activities": []},
        "DeviceList.json": {"DevicesWithFeatures": []},
        "MapList.json": {"ButtonMaps": []},
        "ProtocolList.json": {"Protocols": []},
        "Context.json": {"LatestSLAAccepted": True, "HouseholdUserProfileUri": None, "AccountId-": 1, "InstallerId": None,
                         "CountryCode": None, "Language": language, "Email": "",
                         "SetupSession": {"Type": 0, "Client": None, "SetupType": None, "IsStale": False}},
        "Settings.json": {"RemoteName": "Harmony Touch", "UserImageBucketUri": "", "DefaultImageBucketUri": "",
                          "Settings": [{"Name": n, "Values": v, "MinCount": 0, "SettingId": i + 1, "DefaultValue": d,
                                        "MaxCount": 5 if n == "UserImages" else 1}
                                       for i, (n, v, d) in enumerate(settings_rows)]},
        "ContentUser.json": {"id": "", "user_profile_uri": "", "preferences": []},
    }
    files = {name: dump(doc) for name, doc in docs.items()}
    index = {name[:-5]: json.dumps({"etag": f'"{uuid.uuid4()}"', "type": "application/json"}, separators=(",", ":"))
             for name in docs}
    files["index.json"] = dump(index)
    files["OrderedDeviceList.json"] = b"[]"
    return files
