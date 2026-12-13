import util from "../styles/util.module.css";

// The arrow on cards and rows that link somewhere: ↗ leaves the site, → stays
// on it. Styled in util.module.css (.goArrow) to match text links.
export default function GoArrow({ external, className, ...rest }) {
  return (
    <span
      className={util.goArrow + (className ? " " + className : "")}
      data-external={external || undefined}
      aria-hidden='true'
      {...rest}
    />
  );
}
