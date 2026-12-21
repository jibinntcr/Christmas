import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #06294f, #1c5d91)',
          borderRadius: '50%',
          border: '4px solid #f1be36',
          fontSize: 32
        }}
      >
        🎁
      </div>
    ),
    { ...size }
  );
}
