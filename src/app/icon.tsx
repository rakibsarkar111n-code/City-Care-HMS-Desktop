import { ImageResponse } from 'next/og';

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

// Image generation
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          background: 'transparent', // The screenshot showed it on a dark tab, usually favicons don't have a background block unless requested
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#153B6E', // Navy blue hospital color
        }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 6v4" />
          <path d="M14 14h-4v7" />
          <path d="M14 8h-4" />
          <path d="M18 12h2v9" />
          <path d="M22 21H2" />
          <path d="M6 12H4v9" />
          <path d="M8 21V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v16" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
