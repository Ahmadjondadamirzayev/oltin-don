/** Google Maps embed without an API key, driven by the address in site settings. */
export default function MapEmbed({ query, title }) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query || '')}&output=embed`;
  return (
    <iframe
      className="map-embed"
      src={src}
      title={title}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
