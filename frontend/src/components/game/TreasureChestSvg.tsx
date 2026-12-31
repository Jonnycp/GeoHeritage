interface TreasureChestSvgProps {
  open: boolean;
}

export default function TreasureChestSvg({ open }: TreasureChestSvgProps) {
  return (
    <svg
      viewBox="0 0 190 135"
      className="h-[124px] w-[180px] drop-shadow-[0_8px_0_rgba(8,56,63,0.28)]"
    >
      <ellipse cx="95" cy="122" rx="72" ry="8" fill="#073f49" opacity=".55" />
      {!open && (
        <path
          d="M22 55c0-22 31-39 73-39s73 17 73 39v9H22v-9Z"
          fill="#c98747"
          stroke="#98602f"
          strokeWidth="2"
        />
      )}
      <path
        d="M22 63h146v43c0 7-6 13-13 13H35c-7 0-13-6-13-13V63Z"
        fill="#b27a3f"
      />
      <path d="M22 63h146v10H22z" fill="#f3bd35" />
      {!open && (
        <>
          <path d="M22 55h146v9H22z" fill="#f3bd35" />
          <rect
            x="80"
            y="57"
            width="30"
            height="29"
            rx="8"
            fill="#f3bd35"
            stroke="#98602f"
            strokeWidth="3"
          />
          <circle cx="95" cy="71" r="4" fill="#98602f" />
        </>
      )}
      {open && (
        <g transform="translate(-5 -14) rotate(-9 95 54)">
          <path
            d="M22 55c0-22 31-39 73-39s73 17 73 39v9H22v-9Z"
            fill="#c98747"
            stroke="#98602f"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}
