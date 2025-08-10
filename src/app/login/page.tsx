import LoginForm from '../../components/login'
import TopBar from '../../components/topbar';
import Footer from "../../components/footer";

export default function Login(){
      return (
        <div className='bg-gray-200 min-h-screen'>
          <TopBar />
          <div className='mt-10'>
          <LoginForm/>
          </div>
          <Footer />
        </div>
      );
}
