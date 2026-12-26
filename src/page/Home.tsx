import BecomeAffiliate from "../Section/BecomeAffiliate"
import Category from "../Section/Category"
import Download from "../Section/Download"
import Get from "../Section/Get"
import Hero from "../Section/Hero"
import Premium from "../Section/Premium"
import Products from "../Section/Products"
import Traditional from "../Section/Traditional"
import Trendy from "../Section/Trendy"

function Home(){
    return(
        <main>
            <Hero/>
            <Category/>
            <BecomeAffiliate/>
            <Premium/>
            <Get/>
            <Trendy/>
            <Traditional/>
            <Products/>
            <Download/>
        </main>

    )
}
export default Home