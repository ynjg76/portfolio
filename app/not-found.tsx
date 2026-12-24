import { sitePath } from "../lib/path";
export default function Missing() {
  return (
    <div className="prose">
      <div className="pageHead">
        <small>404</small>
        <h1>Page not found.</h1>
      </div>
      <a href={sitePath("/")}>Return to Yoon’s portfolio →</a>
    </div>
  );
}
