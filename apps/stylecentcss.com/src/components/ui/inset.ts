// a tinted frame holds a part's header; its body sits on an inset sheet whose
// corners run parallel to the frame's: 12px outside, 4px gap, 8px inside
/** The frame around a part with a header, such as a code block or a callout. */
export const FRAME = "p:1 br:xl bg:hover bw:1 bc:border";
/** The header row inside the frame, above the sheet. */
export const FRAME_HEAD = "d:f ai:c g:2 min-h:8 pl:3 pr:1 fs:xs c:ink/60";
/** The inset sheet holding the part's body. */
export const SHEET = "o:h br:lg bg:page bw:1 bc:border bs-o:raised";
