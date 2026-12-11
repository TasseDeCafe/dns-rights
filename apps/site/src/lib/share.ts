/** Share links: plain URLs that open each app. No widget, no third-party request on page load. */
export interface ShareLink {
  id: string;
  label: string;
  href: string;
}

export function shareLinks(opts: {
  url: string;
  message: string;
  emailSubject: string;
  emailLabel: string;
}): ShareLink[] {
  const { url, message, emailSubject, emailLabel } = opts;
  const text = `${message} ${url}`;
  const e = encodeURIComponent;
  return [
    { id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${e(text)}` },
    {
      id: 'telegram',
      label: 'Telegram',
      href: `https://t.me/share/url?url=${e(url)}&text=${e(message)}`,
    },
    { id: 'bluesky', label: 'Bluesky', href: `https://bsky.app/intent/compose?text=${e(text)}` },
    {
      id: 'facebook',
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`,
    },
    { id: 'email', label: emailLabel, href: `mailto:?subject=${e(emailSubject)}&body=${e(text)}` },
  ];
}
