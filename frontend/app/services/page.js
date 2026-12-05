import {Hero,ServiceGrid,CTA} from '../../components/Sections'
export const metadata={title:'Services'}
export default function Page(){return <><Hero tag="Cybersecurity services" title="Assess. Monitor. Defend." description="A layered approach to protecting organizations, reducing risk and strengthening operational resilience." img="soc"/><section className="wrap section"><p className="eyebrow mb-3">Capabilities</p><h2 className="heading mb-8">Security engineered for you.</h2><ServiceGrid all/></section><CTA/></>}
