/** Google Hotels results for one property, where live prices and availability are shown. */
export function getRatesUrl(hotel, destinationName) {
  return `https://www.google.com/travel/hotels?q=${encodeURIComponent(`${hotel.name} ${destinationName}`)}`;
}
