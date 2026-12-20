import React from 'react';

export default function BackgroundGradients() {
  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#f1f6fc] dark:bg-[#080d17] transition-colors duration-300">
      {/* Base Atmospheric Sky / Ocean Canvas (Balanced Soft Tint) */}
      <div
        className="absolute inset-0 dark:opacity-0 transition-opacity duration-300"
        style={{
          background:
            'linear-gradient(135deg, #e0f2fe 0%, #eff6ff 38%, #f4f9ff 68%, #f8fbff 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-0 dark:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'linear-gradient(135deg, #070b14 0%, #0b1426 45%, #09182b 78%, #07101f 100%)',
        }}
      />

      {/* Light Mode Soft Refraction Pools (Subtle Enough to Stay Clean, Rich Enough for Glass) */}
      <div
        className="absolute -top-[16%] -left-[8%] w-[760px] h-[580px] rounded-full blur-[125px] dark:opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.18) 0%, rgba(56, 189, 248, 0.15) 48%, transparent 74%)',
        }}
      />
      <div
        className="absolute top-[10%] right-[-6%] w-[680px] h-[520px] rounded-full blur-[130px] dark:opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(245, 158, 11, 0.09) 0%, rgba(251, 191, 36, 0.06) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute -bottom-[18%] left-[18%] w-[780px] h-[520px] rounded-full blur-[130px] dark:opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(14, 165, 233, 0.19) 0%, rgba(45, 212, 191, 0.12) 48%, transparent 76%)',
        }}
      />
      <div
        className="absolute bottom-[4%] right-[4%] w-[560px] h-[440px] rounded-full blur-[125px] dark:opacity-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.14) 0%, rgba(99, 102, 241, 0.09) 52%, transparent 75%)',
        }}
      />

      {/* Dark Mode Luminous Midnight Ocean Glows */}
      <div
        className="absolute -top-[14%] left-[4%] w-[820px] h-[580px] rounded-full blur-[130px] opacity-0 dark:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.34) 0%, rgba(14, 165, 233, 0.18) 50%, transparent 76%)',
        }}
      />
      <div
        className="absolute top-[10%] right-[-4%] w-[660px] h-[520px] rounded-full blur-[130px] opacity-0 dark:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(245, 158, 11, 0.14) 0%, rgba(56, 189, 248, 0.16) 48%, transparent 74%)',
        }}
      />
      <div
        className="absolute -bottom-[16%] left-[22%] w-[860px] h-[540px] rounded-full blur-[135px] opacity-0 dark:opacity-100 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle, rgba(2, 132, 199, 0.28) 0%, rgba(20, 184, 166, 0.16) 50%, transparent 76%)',
        }}
      />

      {/* Subtle Micro Grid Texture */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.045] transition-opacity duration-300"
        style={{
          backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
}
