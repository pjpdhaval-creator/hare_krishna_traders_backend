const axios = require('axios');

const calculateDistance = async (destination) => {
    try {
        const origin = process.env.SHOP_LOCATION || "Hare Krishna Traders, Lakshmivadi";
        const apiKey = process.env.GOOGLE_MAPS_API_KEY;

        if (!apiKey) {
            console.warn("GOOGLE_MAPS_API_KEY is missing. Returning default distance 0.");
            return 0;
        }

        const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${apiKey}`;

        const { data } = await axios.get(url);

        if (data.rows && data.rows[0].elements && data.rows[0].elements[0].status === "OK") {
            const distanceInMeters = data.rows[0].elements[0].distance.value;
            return distanceInMeters / 1000; // Convert to km
        }

        throw new Error(data.error_message || "Could not calculate distance");
    } catch (error) {
        console.error("Distance Calculation Error:", error.message);
        throw error;
    }
};

const getDeliveryCharge = (distance) => {
    const MAX_DISTANCE_KM = 50;
    const baseCharge = 50;
    const ratePerKm = 12;

    if (distance > MAX_DISTANCE_KM) {
        throw new Error("Delivery not available for this location (Distance exceeds 50 km)");
    }

    return baseCharge + (distance * ratePerKm);
};

module.exports = { calculateDistance, getDeliveryCharge };
