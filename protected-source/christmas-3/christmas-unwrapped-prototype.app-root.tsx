import { BrowserRouter } from 'react-router-dom';
import {
  createRoot,
  // hydrateRoot
} from 'react-dom/client';
import { ChristmasUnwrappedPrototype } from "./christmas-unwrapped-prototype.js";

/**
 * comment this in for server-side rendering (ssr) and comment
 * out of the root.render() invocation below.
*/
// hydrateRoot(
//   document.getElementById("root") as HTMLElement,
//   <BrowserRouter>
//     <ChristmasUnwrappedPrototype />
//   </BrowserRouter>
// );

if (import.meta.hot) {
  import.meta.hot.accept();
}

/**
 * mounting for client side rendering.
 */
const container = document.getElementById('root');
const root = createRoot(container!);

root.render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <ChristmasUnwrappedPrototype />
  </BrowserRouter>
);