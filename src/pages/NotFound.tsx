import { Link } from '../components/Shell'
import { FlatK } from '../components/HallStage'

export default function NotFound() {
  return (
    <section className="gutter relative flex min-h-svh flex-col justify-center overflow-hidden">
      <FlatK className="absolute right-[4%] top-1/2 h-[80%] -translate-y-1/2 rotate-[24deg] opacity-25" />
      <h1 className="wide display relative">No room here</h1>
      <p className="lede relative mt-6">That page does not exist, or it moved in the redesign.</p>
      <div className="relative mt-8 flex flex-wrap gap-3"><Link to="/" className="btn btn-solid">Back to the entrance</Link><Link to="/games" className="btn">Games</Link><Link to="/software" className="btn">Software</Link></div>
    </section>
  )
}
