import './globals.css'

export const metadata = {
  title: 'Eiffel Tower - Cinematic Night',
  description: 'Cinematic noir experience of the Eiffel Tower at night',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
