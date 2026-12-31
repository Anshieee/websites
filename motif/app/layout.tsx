import "./globals.css";
import "./type-faces.css";
import "./explore.css";
import "./mixer.css";
import "./specimen.css";
import "./spread.css";
import "./folio.css";
import "./compose/mix.css";
import "./editions/mix.css";
import "./atlas.css";
export const metadata = { title:"Motif — Web design library", description:"Collect websites, trace the ideas behind them and assemble a visual brief.",icons:{icon:'/favicon.svg'} }
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
