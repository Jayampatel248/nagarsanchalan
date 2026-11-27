import math
from typing import List, Tuple

def haversine_distance_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points on the earth in meters.
    """
    R = 6371000.0  # Earth's radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2.0) ** 2 +
         math.cos(phi1) * math.cos(phi2) *
         math.sin(delta_lambda / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return R * c


def min_distance_to_corridor_meters(current_lat: float, current_lon: float, corridor_points: List[Tuple[float, float]]) -> float:
    """
    Returns the minimum distance in meters between current point and any checkpoint or segment in corridor.
    If corridor has fewer than 1 point, returns 0.0.
    """
    if not corridor_points:
        return 0.0

    min_dist = float("inf")
    for lat, lon in corridor_points:
        dist = haversine_distance_meters(current_lat, current_lon, lat, lon)
        if dist < min_dist:
            min_dist = dist

    return min_dist

