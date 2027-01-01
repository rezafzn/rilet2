interface IconProps {
  className?: string | undefined;
  size?: number;
}

export function HomeIcon({ className, size = 18 }: IconProps) {
  return (
    <svg
      className={className}
      width={Math.round((size * 16.5) / 18 * 10) / 10}
      height={size}
      viewBox="0 0 132 144"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <mask id="ico-home-mask" fill="white">
        <path d="M0 127.543V53.4857C0 50.88 0.585748 48.4114 1.75725 46.08C2.92875 43.7486 4.543 41.8286 6.6 40.32L56.1 3.29143C58.9875 1.09714 62.2875 0 66 0C69.7125 0 73.0125 1.09714 75.9 3.29143L125.4 40.32C127.462 41.8286 129.079 43.7486 130.251 46.08C131.422 48.4114 132.005 50.88 132 53.4857V127.543C132 132.069 130.383 135.944 127.149 139.17C123.915 142.395 120.032 144.005 115.5 144H90.75C88.4125 144 86.4545 143.21 84.876 141.63C83.2975 140.05 82.5055 138.097 82.5 135.771V94.6286C82.5 92.2971 81.708 90.3442 80.124 88.7698C78.54 87.1954 76.582 86.4055 74.25 86.4H57.75C55.4125 86.4 53.4545 87.1899 51.876 88.7698C50.2975 90.3497 49.5055 92.3026 49.5 94.6286V135.771C49.5 138.103 48.708 140.058 47.124 141.638C45.54 143.218 43.582 144.005 41.25 144H16.5C11.9625 144 8.0795 142.39 4.851 139.17C1.6225 135.95 0.0055 132.074 0 127.543Z" />
      </mask>
      <path
        d="M0 127.543V53.4857C0 50.88 0.585748 48.4114 1.75725 46.08C2.92875 43.7486 4.543 41.8286 6.6 40.32L56.1 3.29143C58.9875 1.09714 62.2875 0 66 0C69.7125 0 73.0125 1.09714 75.9 3.29143L125.4 40.32C127.462 41.8286 129.079 43.7486 130.251 46.08C131.422 48.4114 132.005 50.88 132 53.4857V127.543C132 132.069 130.383 135.944 127.149 139.17C123.915 142.395 120.032 144.005 115.5 144H90.75C88.4125 144 86.4545 143.21 84.876 141.63C83.2975 140.05 82.5055 138.097 82.5 135.771V94.6286C82.5 92.2971 81.708 90.3442 80.124 88.7698C78.54 87.1954 76.582 86.4055 74.25 86.4H57.75C55.4125 86.4 53.4545 87.1899 51.876 88.7698C50.2975 90.3497 49.5055 92.3026 49.5 94.6286V135.771C49.5 138.103 48.708 140.058 47.124 141.638C45.54 143.218 43.582 144.005 41.25 144H16.5C11.9625 144 8.0795 142.39 4.851 139.17C1.6225 135.95 0.0055 132.074 0 127.543Z"
        strokeWidth="20"
        stroke="currentColor"
        mask="url(#ico-home-mask)"
      />
    </svg>
  );
}

export function OutlineIcon({ className, size = 18 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="-6 -6 154 154"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M42.7826 22.075C45.4021 22.9491 48.2341 21.5342 49.1082 18.9148C49.9823 16.2954 48.5675 13.4633 45.948 12.5892L44.3653 17.3321L42.7826 22.075ZM24.3013 10.6368L25.884 5.89386L25.8813 5.89296L24.3013 10.6368ZM17.4513 10.0535L18.2066 14.9961H18.2066L17.4513 10.0535ZM11.0881 12.6557L14.0126 16.7112L14.0126 16.7112L11.0881 12.6557ZM5 24.5554H10V24.5542L5 24.5554ZM5 110.964L10 110.965V110.964H5ZM7.76844 119.543L3.71223 122.467H3.71223L7.76844 119.543ZM15.032 124.883L16.6128 120.139L16.612 120.139L15.032 124.883ZM44.3653 134.658L42.7845 139.402L42.7853 139.402L44.3653 134.658ZM53.6347 134.658L55.2147 139.402L55.2152 139.402L53.6347 134.658ZM88.3653 123.086L89.9459 127.83L89.9466 127.829L88.3653 123.086ZM97.642 123.086L99.2237 118.343L99.2233 118.343L97.642 123.086ZM117.699 129.774L116.117 134.517L116.119 134.518L117.699 129.774ZM124.549 130.357L125.304 135.3H125.304L124.549 130.357ZM130.912 127.755L127.987 123.7L127.987 123.7L130.912 127.755ZM137 115.855H132V115.857L137 115.855ZM137 29.4468L132 29.4447V29.4468H137ZM134.235 20.8692L130.177 23.7913V23.7913L134.235 20.8692ZM126.975 15.5281L128.558 10.7851L128.556 10.7846L126.975 15.5281ZM97.642 5.75275L96.0608 10.4961L96.0612 10.4963L97.642 5.75275ZM88.3653 5.75275L89.9456 10.4965L89.9466 10.4961L88.3653 5.75275ZM53.6273 17.3248L55.2073 22.0686L55.2076 22.0685L53.6273 17.3248ZM45.938 12.581C43.3181 11.7083 40.4868 13.1248 39.6142 15.7448C38.7416 18.3647 40.1581 21.1959 42.778 22.0686L44.358 17.3248L45.938 12.581ZM44.3653 17.3321L45.948 12.5892L25.884 5.89386L24.3013 10.6368L22.7186 15.3797L42.7826 22.075L44.3653 17.3321ZM24.3013 10.6368L25.8813 5.89296C22.9248 4.90823 19.7766 4.64017 16.6961 5.11086L17.4513 10.0535L18.2066 14.9961C19.7207 14.7648 21.2681 14.8965 22.7213 15.3806L24.3013 10.6368ZM17.4513 10.0535L16.6961 5.11086C13.6156 5.58156 10.6911 6.77753 8.16353 8.60022L11.0881 12.6557L14.0126 16.7112C15.2549 15.8153 16.6924 15.2275 18.2066 14.9961L17.4513 10.0535ZM11.0881 12.6557L8.16353 8.60022C5.63595 10.4229 3.57769 12.8202 2.15836 15.5944L6.60962 17.8717L11.0609 20.149C11.7585 18.7854 12.7702 17.6071 14.0126 16.7112L11.0881 12.6557ZM6.60962 17.8717L2.15836 15.5944C0.739025 18.3686 -0.000749111 21.4404 4.76837e-07 24.5566L5 24.5554L10 24.5542C9.99963 23.0225 10.3632 21.5126 11.0609 20.149L6.60962 17.8717ZM5 24.5554H4.76837e-07V110.964H5H10V24.5554H5ZM5 110.964L4.76837e-07 110.963C-0.000993252 115.092 1.29779 119.117 3.71223 122.467L7.76844 119.543L11.8247 116.62C10.6379 114.973 9.99951 112.995 10 110.965L5 110.964ZM7.76844 119.543L3.71223 122.467C6.12668 125.817 9.53429 128.322 13.452 129.627L15.032 124.883L16.612 120.139C14.6863 119.498 13.0114 118.266 11.8247 116.62L7.76844 119.543ZM15.032 124.883L13.4512 129.626L42.7845 139.402L44.3653 134.658L45.9461 129.915L16.6128 120.139L15.032 124.883ZM44.3653 134.658L42.7853 139.402C46.8195 140.746 51.1805 140.746 55.2147 139.402L53.6347 134.658L52.0547 129.914C50.0718 130.575 47.9282 130.575 45.9453 129.914L44.3653 134.658ZM53.6347 134.658L55.2152 139.402L89.9459 127.83L88.3653 123.086L86.7848 118.342L52.0541 129.914L53.6347 134.658ZM88.3653 123.086L89.9466 127.829C91.931 127.168 94.0764 127.168 96.0608 127.829L97.642 123.086L99.2233 118.343C95.1861 116.997 90.8213 116.997 86.7841 118.343L88.3653 123.086ZM97.642 123.086L96.0603 127.829L116.117 134.517L117.699 129.774L119.28 125.031L99.2237 118.343L97.642 123.086ZM117.699 129.774L116.119 134.518C119.075 135.503 122.223 135.771 125.304 135.3L124.549 130.357L123.793 125.415C122.279 125.646 120.732 125.514 119.279 125.03L117.699 129.774ZM124.549 130.357L125.304 135.3C128.384 134.829 131.309 133.633 133.836 131.811L130.912 127.755L127.987 123.7C126.745 124.595 125.308 125.183 123.793 125.415L124.549 130.357ZM130.912 127.755L133.836 131.811C136.364 129.988 138.422 127.591 139.842 124.816L135.39 122.539L130.939 120.262C130.241 121.625 129.23 122.804 127.987 123.7L130.912 127.755ZM135.39 122.539L139.842 124.816C141.261 122.042 142.001 118.97 142 115.854L137 115.855L132 115.857C132 117.388 131.637 118.898 130.939 120.262L135.39 122.539ZM137 115.855H142V29.4468H137H132V115.855H137ZM137 29.4468L142 29.4488C142.002 25.3207 140.704 21.2967 138.292 17.947L134.235 20.8692L130.177 23.7913C131.363 25.4378 132.001 27.4157 132 29.4447L137 29.4468ZM134.235 20.8692L138.292 17.947C135.879 14.5973 132.474 12.0917 128.558 10.7851L126.975 15.5281L125.393 20.2711C127.318 20.9132 128.991 22.1448 130.177 23.7913L134.235 20.8692ZM126.975 15.5281L128.556 10.7846L99.2228 1.00922L97.642 5.75275L96.0612 10.4963L125.395 20.2716L126.975 15.5281ZM97.642 5.75275L99.2233 1.00937C95.1861 -0.336458 90.8213 -0.336458 86.7841 1.00937L88.3653 5.75275L89.9466 10.4961C91.931 9.83462 94.0764 9.83462 96.0608 10.4961L97.642 5.75275ZM88.3653 5.75275L86.7851 1.00904L52.0471 12.581L53.6273 17.3248L55.2076 22.0685L89.9456 10.4965L88.3653 5.75275ZM53.6273 17.3248L52.0473 12.581C50.0644 13.2414 47.9209 13.2414 45.938 12.581L44.358 17.3248L42.778 22.0686C46.8122 23.4122 51.1732 23.4122 55.2073 22.0686L53.6273 17.3248ZM49 18.8717H44V136.205H49H54V18.8717H49ZM93 4.20508H88V121.538H93H98V4.20508H93Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function EditIcon({ className, size = 18 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="-6 -6 143 143"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M67.6667 31.7454L99 63.0787M5 94.412L91.1667 8.24536C92.1952 7.21648 93.4164 6.4003 94.7605 5.84345C96.1046 5.28661 97.5451 5 99 5C100.455 5 101.895 5.28661 103.239 5.84345C104.584 6.4003 105.805 7.21648 106.833 8.24536L122.5 23.912C123.529 24.9406 124.345 26.1618 124.902 27.5059C125.459 28.8499 125.745 30.2905 125.745 31.7454C125.745 33.2002 125.459 34.6408 124.902 35.9849C124.345 37.3289 123.529 38.5501 122.5 39.5787L36.3333 125.745H5V94.412Z"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HistoryIcon({ className, size = 18 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="-6 -6 142 142"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M13.4413 92.0651C19.0805 103.47 28.2286 112.765 39.5416 118.585C50.7718 124.355 63.5778 126.302 76.0154 124.132C88.4908 121.937 99.9206 115.762 108.596 106.532C117.349 97.2122 122.923 85.3577 124.516 72.6716C126.131 59.9564 123.696 47.0556 117.556 35.8044C111.472 24.6389 101.963 15.723 90.4289 10.3708C78.9734 5.06517 66.0996 3.64203 53.7618 6.31742C41.4283 8.99078 31.3215 15.0709 22.9614 24.6843C21.9548 25.751 18.0614 30.0577 14.828 36.5578M35.0016 38.3311L10.9413 43.1312L5.00122 18.3309M65.002 44.9979V71.6649L85.0022 84.9984"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TriangleIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      <path d="M1.75 3.25h8.5L6 8.75Z" />
    </svg>
  );
}

export function SearchIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function CloseIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ChevronsUpDownIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m7 15 5 5 5-5" />
      <path d="m7 9 5-5 5 5" />
    </svg>
  );
}

export function LayersIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </svg>
  );
}

export function TerminalIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" />
    </svg>
  );
}

export function SparklesIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4" />
      <path d="M22 5h-4" />
    </svg>
  );
}

export function GitBranchIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="6" y1="3" x2="6" y2="15" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </svg>
  );
}

export function GitMergeIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <path d="M6 21V9a9 9 0 0 0 9 9" />
    </svg>
  );
}

export function CopyIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

export function CheckIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function TrashIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}

export function FileIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    </svg>
  );
}

export function InfoIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function UploadIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

export function PlusIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

export function PanelRightIcon({ className, size = 15 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M15 3v18" />
    </svg>
  );
}

export function MoreVerticalIcon({ className, size = 15 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  );
}

export function PinIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  );
}

export function ArchiveIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="5" x="2" y="3" rx="1" />
      <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </svg>
  );
}

export function SplitIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M12 3v18" />
    </svg>
  );
}

export function ForkIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="18" r="3" />
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="6" r="3" />
      <path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9" />
      <path d="M12 12v3" />
    </svg>
  );
}

export function UndoIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
    </svg>
  );
}

export function RegenerateIcon({ className, size = 12 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

export function MicIcon({ className, size = 15 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  );
}

export function ArrowUpIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  );
}

export function ChevronDownIcon({ className, size = 10 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function RenameIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function UnreadIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M21 12a9 9 0 1 1-9-9" />
    </svg>
  );
}

export function CodeSlashIcon({ className, size = 16 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 154 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M113 33.8899L149 70.001L113 106.112M41 106.112L5 70.001L41 33.8899M91.4 5.00104L62.6 135.001"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AtTagIcon({ className, size = 15 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 124 124"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M123.955 55.8C123.676 48.793 122.018 41.9097 119.077 35.5436C115.876 28.5964 111.347 22.3426 105.745 17.1345C93.958 6.08504 78.4226 0 62.0001 0C49.7377 0 37.7506 3.63618 27.5547 10.4488C17.3589 17.2615 9.41214 26.9446 4.7195 38.2736C0.0268583 49.6026 -1.20095 62.0688 1.19135 74.0956C3.58364 86.1225 9.48859 97.1698 18.1595 105.841C29.7092 117.39 45.3502 123.916 61.6838 123.999C78.0174 124.082 93.724 117.717 105.391 106.286L99.6043 100.381C89.5794 110.249 76.0671 115.766 62.0001 115.733C32.3717 115.733 8.26687 91.6285 8.26687 62C8.26687 32.3715 32.3717 8.26667 62.0001 8.26667C91.1266 8.26667 115.733 30.9806 115.733 57.8667V67.1667C115.733 74.5738 109.244 80.6 101.267 80.6C93.2899 80.6 86.8001 74.5738 86.8001 67.1667V37.2H78.5334V44.1107C74.6974 40.5476 69.8691 38.2344 64.6886 37.4776C59.5081 36.7208 54.2199 37.5561 49.5249 39.8728C44.8299 42.1895 40.9496 45.8782 38.3985 50.4501C35.8474 55.022 34.7458 60.2612 35.2397 65.4733C35.7336 70.6855 37.7997 75.6245 41.1642 79.6358C44.5287 83.6471 49.0327 86.5414 54.0794 87.9349C59.126 89.3285 64.4769 89.1556 69.4231 87.4391C74.3692 85.7227 78.677 82.5437 81.7755 78.3236C85.7554 84.6352 93.0026 88.8667 101.267 88.8667C113.802 88.8667 124 79.1321 124 67.1667V55.8H123.955ZM60.9668 80.6C57.4924 80.6 54.0961 79.5697 51.2073 77.6395C48.3185 75.7092 46.0669 72.9657 44.7373 69.7558C43.4077 66.5459 43.0599 63.0138 43.7377 59.6062C44.4155 56.1986 46.0886 53.0686 48.5453 50.6118C51.002 48.1551 54.1321 46.482 57.5397 45.8042C60.9473 45.1264 64.4794 45.4743 67.6892 46.8038C70.8991 48.1334 73.6427 50.385 75.5729 53.2738C77.5032 56.1626 78.5334 59.559 78.5334 63.0333C78.5282 67.6907 76.6757 72.1558 73.3825 75.449C70.0892 78.7423 65.6241 80.5947 60.9668 80.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function DeleteSolidIcon({ className, size = 16 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 107 137"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M7.64286 121.778C7.64286 130.15 14.5214 137 22.9286 137H84.0714C92.4786 137 99.3571 130.15 99.3571 121.778V45.6667C99.3571 37.2944 92.4786 30.4444 84.0714 30.4444H22.9286C14.5214 30.4444 7.64286 37.2944 7.64286 45.6667V121.778ZM99.3571 7.61111H80.25L74.8236 2.20722C73.4479 0.837222 71.4607 0 69.4736 0H37.5264C35.5393 0 33.5521 0.837222 32.1764 2.20722L26.75 7.61111H7.64286C3.43929 7.61111 0 11.0361 0 15.2222C0 19.4083 3.43929 22.8333 7.64286 22.8333H99.3571C103.561 22.8333 107 19.4083 107 15.2222C107 11.0361 103.561 7.61111 99.3571 7.61111Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function AddBoxIcon({ className, size = 16 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 132 132"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M92.4 0H39.6C17.7606 0 0 17.7606 0 39.6V125.4C0 127.15 0.695355 128.829 1.93309 130.067C3.17084 131.305 4.84957 132 6.6 132H92.4C114.239 132 132 114.239 132 92.4V39.6C132 17.7606 114.239 0 92.4 0ZM99 72.6H72.6V99H59.4V72.6H33V59.4H59.4V33H72.6V59.4H99V72.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CaretUpIcon({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8.76 3.55a.92.92 0 0 0-1.52 0L2.08 10.7a.85.85 0 0 0 .69 1.35h10.46a.85.85 0 0 0 .69-1.35L8.76 3.55Z" />
    </svg>
  );
}

export function CaretDownIcon({ className, size = 18 }: IconProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M7.24 12.45a.92.92 0 0 0 1.52 0l5.16-7.15a.85.85 0 0 0-.69-1.35H2.77a.85.85 0 0 0-.69 1.35l5.16 7.15Z" />
    </svg>
  );
}

export function GripDotsIcon({ className, size = 16 }: IconProps) {
  return (
    <svg className={className} width={size} height={10} viewBox="0 0 18 10" fill="currentColor" aria-hidden="true">
      <circle cx="3" cy="2.5" r="1.2" />
      <circle cx="9" cy="2.5" r="1.2" />
      <circle cx="15" cy="2.5" r="1.2" />
      <circle cx="3" cy="7.5" r="1.2" />
      <circle cx="9" cy="7.5" r="1.2" />
      <circle cx="15" cy="7.5" r="1.2" />
    </svg>
  );
}

export function CircleCheckIcon({ className, size = 15 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function CircleXIcon({ className, size = 15 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </svg>
  );
}

export function FilesIcon({ className, size = 18 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 130 143"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M86.574 11.65C82.7793 7.4186 77.358 5 71.6667 5H25C13.954 5 5 13.9316 5 24.95V84.8C5 90.4771 7.42467 95.8849 11.6667 99.6701M125 78.15L85 38.25H58.3333C47.2873 38.25 38.3333 47.1816 38.3333 58.2V118.05C38.3333 129.068 47.2873 138 58.3333 138H105C116.046 138 125 129.068 125 118.05V78.15ZM85 38.25V58.2C85 69.2184 93.954 78.15 105 78.15H125"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DocumentLinesIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 8h10" />
      <path d="M7 12h6" />
      <path d="M7 16h8" />
    </svg>
  );
}

export function FileTextIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

export function BookOpenIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" />
    </svg>
  );
}

export function ChevronLeftIcon({ className, size = 15 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon({ className, size = 13 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function DownloadIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function SlidersIcon({ className, size = 13 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="18" y2="18" />
      <circle cx="9" cy="6" r="2" fill="var(--bg-subtle)" />
      <circle cx="15" cy="12" r="2" fill="var(--bg-subtle)" />
      <circle cx="11" cy="18" r="2" fill="var(--bg-subtle)" />
    </svg>
  );
}

export function BellIcon({ className, size = 16 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

export function CircleDotIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CheckSquareIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="3" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  );
}
