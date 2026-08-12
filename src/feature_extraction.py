import math
import ipaddress

from collections import Counter
from urllib.parse import urlparse


def calculate_entropy(text):
    if not text:
        return 0.0

    counts = Counter(text)
    probabilities = [
        count / len(text)
        for count in counts.values()
    ]

    return -sum(
        p * math.log2(p)
        for p in probabilities
    )


def count_suspicious_keywords(url):

    suspicious_keywords = [
        "login",
        "signin",
        "verify",
        "verification",
        "secure",
        "account",
        "update",
        "confirm",
        "banking",
        "password",
        "credential",
        "wallet",
        "payment",
        "invoice",
        "support"
    ]

    url_lower = str(url).lower()

    return sum(
        1
        for keyword in suspicious_keywords
        if keyword in url_lower
    )


def extract_basic_url_features(url):

    url = str(url)

    return {
        "custom_url_length": len(url),
        "custom_num_digits": sum(c.isdigit() for c in url),
        "custom_num_letters": sum(c.isalpha() for c in url),
        "custom_num_dots": url.count("."),
        "custom_num_hyphens": url.count("-"),
        "custom_num_underscores": url.count("_"),
        "custom_num_slashes": url.count("/"),
        "custom_num_question_marks": url.count("?"),
        "custom_num_equals": url.count("="),
        "custom_num_ampersands": url.count("&"),
        "custom_num_at_symbols": url.count("@"),
        "custom_has_https": int(
            url.lower().startswith("https://")
        )
    }


def extract_advanced_url_features(url):

    url = str(url)
    parsed = urlparse(url)

    hostname = parsed.hostname or ""
    path = parsed.path or ""
    query = parsed.query or ""

    try:
        ipaddress.ip_address(hostname)
        is_ip = 1
    except ValueError:
        is_ip = 0

    path_parts = [
        part
        for part in path.split("/")
        if part
    ]

    query_params = (
        0
        if query == ""
        else len(query.split("&"))
    )

    return {
        "custom_is_ip_address": is_ip,
        "custom_hostname_length": len(hostname),
        "custom_path_length": len(path),
        "custom_query_length": len(query),
        "custom_path_depth": len(path_parts),
        "custom_num_query_params": query_params,
        "custom_suspicious_keyword_count":
            count_suspicious_keywords(url),
        "custom_url_entropy":
            calculate_entropy(url)
    }


def extract_url_features(url):

    basic = extract_basic_url_features(url)
    advanced = extract_advanced_url_features(url)

    return {
        **basic,
        **advanced
    }