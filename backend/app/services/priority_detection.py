
def detect_priority(title: str, description: str, category: str) -> str:
    """
    Determine civic complaint priority using
    keyword-based rules and complaint categories.
    """

    text = f"{title} {description}".lower()
    category = category.lower().strip()

    # Critical: Immediate threat to human life or safety
    critical_keywords = [
        "life threatening",
        "electrocution",
        "electric shock",
        "exposed live wire",
        "fire",
        "building collapse",
        "road collapse",
        "serious injury",
        "fatal accident",
        "major accident",
        "gas leak",
        "emergency"
    ]

    # High: Serious infrastructure problems
    high_keywords = [
        "severe",
        "major",
        "overflowing",
        "blocked drain",
        "large pothole",
        "water pipeline burst",
        "pipeline burst",
        "urgent",
        "heavy leakage",
        "fallen electric pole",
        "transformer damage"
    ]

    low_keywords = [
    "minor cosmetic issue",
    "slight cosmetic damage",
    "cosmetic damage"
]

    # Check critical priority first
    if any(keyword in text for keyword in critical_keywords):
        return "critical"

    # Category-specific high-priority rules
    if category == "streetlight" and (
        "not working" in text or "not functioning" in text
    ):
        return "high"

    if category == "road_damage" and (
        "large pothole" in text or "road damage" in text
    ):
        return "high"

    if category == "water_leakage" and (
        "heavy leakage" in text or "pipeline burst" in text
    ):
        return "high"

    # General high-priority detection
    if any(keyword in text for keyword in high_keywords):
        return "high"

    # Low-priority detection
    if any(keyword in text for keyword in low_keywords):
        return "low"

    # Default priority
    return "medium"
