import ReactDOMServer from "react-dom/server";
import { StaticRouter } from "react-router";
import { ChristmasUnwrappedPrototype } from "./christmas-unwrapped-prototype.js";

interface IRenderProps {
  path: string;
}

export const render = async ({ path }: IRenderProps) => {
  return ReactDOMServer.renderToString(
    <StaticRouter location={path}>
      <ChristmasUnwrappedPrototype />
    </StaticRouter>
  );
};

/**
 * implement loadScripts() to inject scripts to the head
 * during SSR.
 */
// export const loadScripts = async () => {
//   return '<script></script>';
// }
