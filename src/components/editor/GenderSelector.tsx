"use client";

import { useAvatarStore } from "@/store/AvatarStoreProvider";

export default function GenderSelector() {
  const gender = useAvatarStore((state) => state.config.gender);
  const setGender = useAvatarStore((state) => state.setGender);
  return <fieldset className="gender-selector">
    <legend>性別</legend>
    <div className="gender-options">
      {(["male", "female"] as const).map((value) => <button key={value} type="button" aria-pressed={gender === value} onClick={() => setGender(value)}>
        <svg aria-hidden="true" viewBox="0 0 64 64" width="52" height="52">
          {value === "female" && <path d="M12 50V28C12 1 52 1 52 28V50Z" fill="#49352f" />}
          <path d="M13 64C13 42 51 42 51 64" fill={value === "male" ? "#72978a" : "#b59ac4"} />
          <ellipse cx="32" cy="29" rx="17" ry="19" fill="#edbb98" />
          <path d="M15 28C8 3 54 1 49 27C40 24 36 16 34 15C29 23 21 25 15 28" fill="#49352f" />
          <ellipse cx="26" cy="30" rx="2" ry="3" fill="#352c2b" /><ellipse cx="39" cy="30" rx="2" ry="3" fill="#352c2b" />
          <path d="M28 39Q32 43 36 39" fill="none" stroke="#9e5e56" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>{value === "male" ? "男生" : "女生"}</span><span className="selection-dot" aria-hidden="true" />
      </button>)}
    </div>
    <p>切換性別會更換髮型，保留顏色與比例。</p>
  </fieldset>;
}
