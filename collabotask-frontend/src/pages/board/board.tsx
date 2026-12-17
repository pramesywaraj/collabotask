import { Outlet } from "react-router";

export function Component() {
  return (
    <div>
      <h1>Board</h1>
      <p>The board screen replaces this.</p>
      <Outlet />
    </div>
  );
}
