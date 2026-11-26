import { GroupBase, StylesConfig, Theme } from "react-select";
import { SelectValue } from "../App";

// react-select paints itself from its own palette rather than the stylesheet,
// so the Minecraft ID List colours have to be handed to it directly
const darkSelectTheme = (theme: Theme): Theme => ({
  ...theme,
  colors: {
    ...theme.colors,
    primary: "#ffb400", // selected option
    primary75: "#d99a00",
    primary50: "#3a3222", // option being clicked
    primary25: "#333333", // hovered or keyboard-focused option
    neutral0: "#2b2b2b", // control and menu background
    neutral5: "#242424",
    neutral10: "#333333",
    neutral20: "#3a3a3a", // border, dropdown arrow, separator
    neutral30: "#ffb400", // hovered border
    neutral40: "#666666",
    neutral50: "#666666", // placeholder
    neutral60: "#bbbbbb",
    neutral70: "#bbbbbb",
    neutral80: "#bbbbbb", // typed and selected text
    neutral90: "#dddddd",
  },
});

const darkSelectStyles: StylesConfig<SelectValue, false, GroupBase<SelectValue>> = {
  menu: (provided) => ({
    ...provided,
    border: "1px solid #3a3a3a",
    borderRadius: 3,
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.6)",
  }),
};

export { darkSelectTheme, darkSelectStyles };
