import type { CSSProperties } from "react";

/**
 * Menu icons as inline SVG so they can follow the theme.
 * Every icon is two-tone and reads its colours from two variables:
 *   --icon-body    emerald-950 (light mode) / emerald-50 (dark mode)
 *   --icon-detail  emerald-50 (light mode) / emerald-950 (dark mode)
 * Only these two colours are used; the theme just swaps which is which.
 * The values live in ICON_VARS below, so retuning the palette is a one-line change.
 * Generated from the original .svg files; re-export from the source art if it changes.
 */

interface IconProps {
  className?: string;
}

const svgProps = {
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true,
  focusable: false,
} as const;

// Written out in full so Tailwind can see the classes. `dark:` follows the
// `.dark` class that ThemeContext puts on <html>.
const ICON_VARS =
  "[--icon-body:#022c22] [--icon-detail:#ecfdf5] dark:[--icon-body:#ecfdf5] dark:[--icon-detail:#022c22]";

const iconClass = (className?: string) =>
  className ? `${ICON_VARS} ${className}` : ICON_VARS;

export const WatchlistIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1454.504 921.673"
    className={iconClass(className)}
  >
    <path
      d="M28.903,921.673C12.966,921.673,0,908.691,0,892.735L9.656,45.668C10.627,20.17,31.58,0,57.097,0   h255.668c26.22,0,47.476,21.256,47.476,47.476v36.12c0,5.608,4.546,10.154,10.154,10.154h711.157   c29.386,0,51.769,26.336,47.033,55.338L1106.062,287c-1.011,6.187,3.772,11.803,10.041,11.79l320.995-0.645   c4.505-0.009,8.477,2.951,9.756,7.27c0,0,19.823,70.352-4.353,106.799c-10.369,15.631-31.063,35.195-70.764,39.637l-1.654,0.185   c-0.375,0.042-0.752,0.063-1.129,0.063h-10.717c-3.256,0-6.315,1.562-8.225,4.199l-57.561,79.506   c-5.125,7.079,0.492,16.895,9.192,16.062c0,0,46.822-4.41,48.234-4.41c20.468,0,38.151,13.92,43.004,33.851   c4.847,19.907-4.481,40.393-22.684,49.815c0,0-369.656,191.288-370.925,191.418C999.273,822.54,29.669,921.673,28.903,921.673z"
      style={{ fill: "var(--icon-body)" }}
    />
    <path
      d="M1333.766,419.718h-31.83l-151.328,199.3   l-79.362-0.51l-877.24,184.59l-8.37,0.32l-35.993,2.524l-21.2,0.81c-59.26-41.57,25.64-89.32,25.64-89.32l46.43-0.89   l233.233-282.604c0,0-65.01,11.11-81.51-9.25c-20.69-25.53,43.5-76.25,43.5-76.25l383.62-1.02l601.97-1.59   C1381.326,345.828,1400.986,412.198,1333.766,419.718z"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M1359.808,595.483l-362.27,187.73L48.002,879.29c-0.13,0.02-0.19-0.17-0.06-0.23l179.216-83.377   l264.91-125.53l620.7-59.38l244.64-23.41C1362.128,586.913,1364.018,593.303,1359.808,595.483z"
      style={{ fill: "var(--icon-body)" }}
    />
    <path
      d="M543.106,372.647l68.263-0.659   c25.567-0.247,40.019,29.239,24.161,49.296l-46.581,58.915c-5.707,7.218-14.373,11.466-23.574,11.554l-69.872,0.674   c-25.801,0.249-40.181-29.712-23.848-49.686l48.19-58.931C525.56,376.824,534.081,372.734,543.106,372.647z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 11,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M748.742,370.664l68.263-0.659   c25.567-0.247,40.019,29.239,24.161,49.296l-46.581,58.915c-5.707,7.218-14.373,11.466-23.574,11.554l-69.872,0.674   c-25.801,0.249-40.181-29.712-23.848-49.686l48.19-58.931C731.195,374.841,739.717,370.751,748.742,370.664z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 11,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M954.378,368.68l68.263-0.659   c25.567-0.247,40.019,29.239,24.161,49.296l-46.581,58.915c-5.707,7.218-14.373,11.466-23.574,11.555l-69.872,0.674   c-25.801,0.249-40.181-29.712-23.848-49.686l48.19-58.931C936.831,372.857,945.353,368.767,954.378,368.68z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 11,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M1160.014,366.696l68.263-0.659   c25.567-0.247,40.019,29.239,24.161,49.296l-46.581,58.915c-5.707,7.218-14.373,11.466-23.574,11.555l-69.872,0.674   c-25.801,0.249-40.181-29.712-23.848-49.686l48.19-58.931C1142.467,370.873,1150.989,366.783,1160.014,366.696z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 11,
        strokeMiterlimit: 10,
      }}
    />
  </svg>
);

export const HistoryIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1053.343 1443.799"
    className={iconClass(className)}
  >
    <path
      d="M15.102,1434.64v-231.399h88   c0,0,22.597-327.034,271.298-437.32v-85.934C125.698,569.7,103.102,240.559,103.102,240.559h-88L16.629,15h1021.714v231.399h-88   c0,0-22.597,323.301-271.298,433.588v85.934c248.702,110.287,271.298,431.48,271.298,431.48h88v231.399H1.183"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-body)",
        strokeWidth: 30,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M314.08,385.447h436.517   c17.303,0,29.628,16.78,24.466,33.296C756.692,477.52,699.847,593.844,537.2,597.256   c-163.034,3.42-225.946-116.846-247.292-177.632C284.045,402.93,296.386,385.447,314.08,385.447z"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 30,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M278.282,1167.161   c-25.461,0-42.391-26.447-31.608-49.513c35.799-76.577,123.621-214.788,290.526-212.582   c165.555,2.187,255.46,136.248,293.025,211.758c11.519,23.155-5.352,50.338-31.214,50.338H278.282z"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 30,
        strokeMiterlimit: 10,
      }}
    />
    <line
      x1="532.341"
      y1="574.399"
      x2="532.341"
      y2="932.494"
      style={{
        fill: "none",
        stroke: "var(--icon-detail)",
        strokeWidth: 45,
        strokeMiterlimit: 10,
      }}
    />
  </svg>
);

export const PlaylistIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1367.34 992.32"
    className={iconClass(className)}
  >
    <path
      d="M78.89,992.32C35.39,992.32,0,956.93,0,913.43V78.89C0,35.39,35.39,0,78.89,0h233.05   c43.5,0,78.89,35.39,78.89,78.89v19.09h897.62c43.5,0,78.89,35.39,78.89,78.89v736.56c0,43.5-35.39,78.89-78.89,78.89H78.89z"
      style={{ fill: "var(--icon-body)" }}
    />
    <path
      d="M1327.34,176.87v736.56c0,21.48-17.41,38.89-38.89,38.89H78.89c-21.48,0-38.89-17.41-38.89-38.89   V78.89C40,57.41,57.41,40,78.89,40h233.05c21.48,0,38.89,17.41,38.89,38.89v20.2c0,21.48,17.42,38.89,38.89,38.89h898.73   C1309.93,137.98,1327.34,155.39,1327.34,176.87z"
      style={{ fill: "var(--icon-body)" }}
    />
    <path
      d="M381.432,952.318V610.361   c0-22.723,18.42-41.143,41.143-41.143h559.238c22.723,0,41.143,18.42,41.143,41.143v341.957"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
  </svg>
);

export const SubscriptionsIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1297.883 1297.883"
    className={iconClass(className)}
  >
    <circle
      cx="648.942"
      cy="648.942"
      r="648.942"
      style={{ fill: "var(--icon-body)" }}
    />
    <path
      d="M243.595,581.242   c0,0,155.118-230.176,407.811,10.008"
      style={{
        fill: "none",
        stroke: "var(--icon-detail)",
        strokeWidth: 100,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M871.574,591.25c0,0,200.959-240.183,361.081,0"
      style={{
        fill: "none",
        stroke: "var(--icon-detail)",
        strokeWidth: 100,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M481.276,793.905h510.39   c0,0-145.926,237.681-284.211,207.659C569.17,971.54,481.276,793.905,481.276,793.905z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 100,
        strokeMiterlimit: 10,
      }}
    />
  </svg>
);

export const FilmmapIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1432.898 1433.296"
    className={iconClass(className)}
  >
    <path
      d="M718.675,1420.796   c-148.913,0-297.052-47.607-417.127-134.048c-127.911-92.084-218.281-221.79-261.344-375.091   C-1.954,765.097,4.168,605.054,57.441,460.979c26.711-72.241,64.311-138.538,111.754-197.051   c49.4-60.928,108.269-111.857,174.97-151.377C454.793,47.092,580.181,12.5,706.798,12.5c191.386,0,378.473,77.971,513.287,213.923   c63.355,63.888,112.819,137.805,147.02,219.696c36.142,86.536,54.063,179.451,53.268,276.154l-0.002,0.263   c-0.244,102.091-24.206,205.934-69.297,300.184c-45.318,94.726-111.365,178.421-191.009,242.048   c-64.32,51.772-135.9,91.444-212.746,117.909C873.873,1407.97,796.946,1420.796,718.675,1420.796z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-body)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M1181.762,1174.068c48.578-82.418,61.286-242.934,54.15-299.988   c-5.787-46.275-36.507-80.858-62.673-109.082c-14.66-15.807-31.328-29.607-49.513-41.163   c-53.141-33.791-176.967-117.416-183.108-172.699c-4.825-43.39,9.633-72.305,35.984-96.48c9.65-8.84,44.47-40.758,73.064-63.499   c19.316-15.352,43.188-23.871,67.851-24.394l144.313-8.078c0,0,88.553,107.725,106.41,326.079   c5.732,70.088-4.933,139.878-24.251,217.152c-14.781,59.126-50.771,121.465-74.55,161.31L1181.762,1174.068z"
      style={{ fill: "var(--icon-detail)" }}
    />
    <path
      d="M742.381,1055.263c-11.269,7.912-21.189,17.562-29.405,28.612l-67.177,90.491   c-20.851,28.072-61.778,31.024-86.425,6.242l-132.481-133.189c0,0-97.357-8.671-159.051-101.22   c-59.771-89.647,47.051-180.712,35.663-209.189C274.591,664.704,89.172,533.405,89.172,533.405   c26.014-87.724,66.451-157.651,105.354-209.796c0.084-0.101,0.169-0.202,0.236-0.304c56.953-76.27,110.533-114.396,110.533-114.396   l231.896,48.822c0,0,55.519,12.703,82.512,87.893c25.12,69.994-10.341,163.302-35.511,206.557   c-8.84,15.166-29.995,40.842-64.005,72.727L410.38,712.025c0,0,21.02,83.018,87.859,92.465   c51.791,7.322,122.342,16.921,176.022,24.158c62.453,8.435,122.561,29.641,176.09,62.892c8.789,5.449,16.415,10.628,21.914,15.132   C906.864,934.98,787.542,1023.565,742.381,1055.263z"
      style={{ fill: "var(--icon-detail)" }}
    />
  </svg>
);

export const GenresIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1403.281 1026.806"
    className={iconClass(className)}
  >
    <path
      d="M811.065,453.62   c0-202.355-57.939-371.846-89.123-429.237c-7.192-13.236-25.218-16.017-35.79-5.286C394.741,314.866,123.322,303.6,36.686,297.659   c-15.952-1.094-27.941,14.242-23.099,29.481C46.304,430.108,201.859,813.314,629.13,830.917c0,0,107.618,13.202,181.936-360.494   V453.62H811.065z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-body)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M880.128,992.381   C660.062,704.573,758.51,407.119,758.51,407.119s393.3-301.311,631.683,191.864c0,0-31.241,154.025-186.467,286.44   c-142.724,121.751-223.027,121.603-270.869,128.325C912.645,1016.589,892.411,1008.445,880.128,992.381L880.128,992.381z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-body)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M507.561,537.788   c0,0,11.716-102.596,70.755-138.468c60.104-36.519,102.71-25.106,102.71-25.106"
      style={{
        fill: "none",
        stroke: "var(--icon-detail)",
        strokeWidth: 40,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M169,575.829c0,0,12.48-28.29,44.888-39.562   c34.997-12.173,100.935-19.02,162.561,42.605"
      style={{
        fill: "none",
        stroke: "var(--icon-detail)",
        strokeWidth: 40,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M974.575,546.076   c0,0-73.829,99.282-203.241,108.781"
      style={{
        fill: "none",
        stroke: "var(--icon-detail)",
        strokeWidth: 40,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M1106.856,578.871   c0,0,16.422,149.629,116.951,193.54"
      style={{
        fill: "none",
        stroke: "var(--icon-detail)",
        strokeWidth: 40,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M1103.142,888.694   c-73.983-284.344-284.207-70.656-284.207-70.656L1103.142,888.694z"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M358.761,699.844l278.095-124.19   c0,0,22.095,167.125-73.905,176.515S358.761,699.844,358.761,699.844z"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
  </svg>
);

export const RandomIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 944.105 970.343"
    className={iconClass(className)}
  >
    <polygon
      points="20.269,860.097 0,160.469 430.662,0 944.105,51.208 934.771,678.683 632.75,970.343  "
      style={{ fill: "var(--icon-body)" }}
    />
    <polygon
      points="908.631,82.843 899.991,663.613 621.321,932.723 54.431,830.683 35.711,184.513    435.271,35.633  "
      style={{ fill: "var(--icon-body)" }}
    />
    <path
      d="M35.713,184.509"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.9996 -0.0289 0.0289 0.9996 -5.2807 8.2242)"
      cx="281.4"
      cy="186.491"
      rx="62.476"
      ry="9.093"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.9996 -0.0289 0.0289 0.9996 -2.7677 13.3762)"
      cx="460.592"
      cy="102.275"
      rx="62.476"
      ry="9.093"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.9996 -0.0289 0.0289 0.9996 -5.7591 16.3221)"
      cx="560.839"
      cy="207.065"
      rx="62.476"
      ry="9.093"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.9996 -0.0289 0.0289 0.9996 -3.2735 20.5988)"
      cx="709.784"
      cy="123.357"
      rx="62.476"
      ry="9.093"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.998 -0.0627 0.0627 0.998 -21.8095 11.3927)"
      cx="170.637"
      cy="353.228"
      rx="34.286"
      ry="51.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.998 -0.0627 0.0627 0.998 -24.4755 27.9022)"
      cx="432.38"
      cy="403.966"
      rx="34.286"
      ry="51.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.998 -0.0627 0.0627 0.998 -33.6317 11.916)"
      cx="173.064"
      cy="541.876"
      rx="34.286"
      ry="51.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.998 -0.0627 0.0627 0.998 -36.2978 28.4254)"
      cx="434.807"
      cy="592.614"
      rx="34.286"
      ry="51.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.998 -0.0627 0.0627 0.998 -45.4506 12.4745)"
      cx="176.054"
      cy="730.488"
      rx="34.286"
      ry="51.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.998 -0.0627 0.0627 0.998 -48.1167 28.9839)"
      cx="437.798"
      cy="781.226"
      rx="34.286"
      ry="51.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.1028 -0.9947 0.9947 0.1028 465.6008 1077.2355)"
      cx="829.929"
      cy="280.528"
      rx="57.905"
      ry="19.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.1028 -0.9947 0.9947 0.1028 223.9001 1017.425)"
      cx="675.924"
      cy="384.601"
      rx="57.905"
      ry="19.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.1028 -0.9947 0.9947 0.1028 -81.5666 1309.4347)"
      cx="685.057"
      cy="699.931"
      rx="57.905"
      ry="19.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.1028 -0.9947 0.9947 0.1028 194.4297 1200.9125)"
      cx="762.899"
      cy="492.681"
      rx="57.905"
      ry="19.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <ellipse
      transform="matrix(0.1028 -0.9947 0.9947 0.1028 196.0078 1334.9518)"
      cx="837.988"
      cy="558.826"
      rx="57.905"
      ry="19.81"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
  </svg>
);

export const ReportIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1390.972 1252.935"
    className={iconClass(className)}
  >
    <path
      d="M486.099,1252.935c-175.469,0-286.66-0.535-330.483-1.592   c-56.843-1.373-99.426-19.109-126.569-52.717c-25.76-31.896-34.801-76.529-25.458-125.677c2.682-14.089,7.294-27.789,13.709-40.721   L499.277,60.335l0.396-0.736c1.315-2.443,8.486-15.312,20.564-28.84c2.135-2.391,4.31-4.677,6.525-6.856   c13.245-13.032,31.027-20.42,49.604-20.834L713.862,0c43.21,0,80.747,16.198,102.875,54.687l552.918,963.479l0.155,0.282   c23.57,42.648,27.661,92.991,11.217,138.104c-2.002,5.507-4.328,10.988-6.91,16.28c-10.756,22.063-30.575,38.453-54.373,44.963   l-0.584,0.161l-119.485,29.56c-4.768,1.364-9.67,2.348-14.591,2.928l-2.795,0.901l-7.788,0.013   C1170.684,1251.374,782.084,1252.935,486.099,1252.935z"
      style={{ fill: "var(--icon-body)" }}
    />
    <path
      d="M1231.62,1105.948   c-2.62,68-34.78,87.8-49.71,93.35c-0.01,0-0.02,0.01-0.03,0.01c-2.45,0.91-4.44,1.44-5.75,1.73c-0.96,0.21-1.56,0.29-1.71,0.31   c-0.03,0.01-0.04,0.01-0.04,0.01s-870.26,3.55-1017.56,0c-113-2.73-111.12-82.2-104.11-119.07c1.84-9.67,5.01-19.03,9.38-27.84   L543.7,83.298c0,0,20.3-37.71,49.79-40.8c1.26-0.14,2.54-0.21,3.84-0.21c2.61,0,5.28,0.28,8.01,0.89   c13.79,3.06,29.04,14.44,44.84,40.12c51.86,84.28,488.9,827.95,564.38,956.4C1226.34,1059.748,1232.51,1082.708,1231.62,1105.948z"
      style={{
        fill: "var(--icon-detail)",
        stroke: "var(--icon-detail)",
        strokeWidth: 25,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M444.667,413.802l179.098-56.954   c24.766-7.876,50.238,10.074,46.017,32.426l-89.549,474.201c-6.184,32.745-60.928,33.248-67.93,0.625l-89.549-417.247   C419.725,432.736,428.968,418.794,444.667,413.802z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 15,
        strokeMiterlimit: 10,
      }}
    />
    <path
      d="M506.753,983.687l57.852-16.527   c26.457-7.558,52.146,14.366,50.143,42.795l-3.797,53.902c-1.519,21.562-18.801,38.25-39.612,38.25h-54.055   c-21.935,0-39.718-18.473-39.718-41.26v-37.375C477.567,1004.897,489.514,988.612,506.753,983.687z"
      style={{
        fill: "var(--icon-body)",
        stroke: "var(--icon-detail)",
        strokeWidth: 15,
        strokeMiterlimit: 10,
      }}
    />
  </svg>
);

export const ContactIcon = ({ className }: IconProps) => (
  <svg
    {...svgProps}
    viewBox="0 0 1389.95 943.171"
    className={iconClass(className)}
  >
    <path
      d="M1153.335,782.883H63.811C28.625,782.883,0,754.258,0,719.072V63.83C0,28.634,28.625,0,63.811,0   H1326.12c35.197,0,63.831,28.634,63.831,63.83v879.341L1153.335,782.883z"
      style={{ fill: "var(--icon-body)" }}
    />
  </svg>
);

/**
 * Raster (PNG) icons can't use CSS variables inside the file, so the image is
 * used as a mask and filled with the icon body colour instead.
 * Works for any single-color PNG/SVG with transparency.
 */
export const MaskIcon = ({
  src,
  className,
}: {
  src: string;
  className?: string;
}) => {
  const style: CSSProperties = {
    WebkitMaskImage: `url("${src}")`,
    maskImage: `url("${src}")`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
  };
  return (
    <span
      aria-hidden
      className={`inline-block bg-[var(--icon-body)] ${iconClass(className)}`}
      style={style}
    />
  );
};
