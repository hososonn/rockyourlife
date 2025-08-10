import SignUpForm from '../../components/signup'
import TopBar from '../../components/topbar';
import Footer from "../../components/footer";

export default function Signup(){
      return (
        <div className='bg-gray-200 min-h-screen'>
          <TopBar />
          <div className='mt-10'>
          <SignUpForm/>
          </div>
          <Footer />
        </div>
      );
}
