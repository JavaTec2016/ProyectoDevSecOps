import React, { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import ReactDOM from 'react-dom'

const SITE_KEY = '6LdGMkEuAAAAAJY2S8zBnHi2yAjuiyU8X_ulCZa4';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [user, setUser] = useState('');
    const [pass, setPass] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const recaptcharef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<number | null>(null);

    useEffect(() => {
        const scriptId = 'recaptcha-enterprise-script';
        if (document.getElementById(scriptId)) return;

        const script = document.createElement('script');
        script.id = scriptId;
        script.src = `https://www.google.com/recaptcha/enterprise.js?render=${SITE_KEY}`;
        script.async = true;
        document.head.appendChild(script);
    }, []);

    const getRecaptchaToken = (): Promise<string> => {
        return new Promise((resolve, reject) => {
            if (!window.grecaptcha?.enterprise) {
                reject(new Error('reCAPTCHA script not loaded yet.'));
                return;
            }

            window.grecaptcha.enterprise.ready(async () => {
                try {
                    const token = await window.grecaptcha.enterprise.execute(SITE_KEY, {
                        action: 'LOGIN',
                    });
                    resolve(token);
                } catch (err) {
                    reject(err);
                }
            });
        });
    };
    
    const handleSubmit = async (e:React.SubmitEvent<HTMLFormElement>) =>{
        e.preventDefault();
        setIsLoading(true);

        try {
            const grecaptchaToken = await getRecaptchaToken();

            if (!grecaptchaToken) {
                toast.error('No se pudo validar el captcha');
                return;
            }

            const msg = await login({
                username: user,
                password: pass,
                grecaptchatoken: grecaptchaToken,
            });

            if (msg.error) {
                console.error(msg.error);
                toast.error(msg.error.detail);
                return;
            }

            toast.success('Bienvenido: ' + user);
            navigate('/colectas');
        } catch (error) {
            console.error(error);
            toast.error('Error al verificar reCAPTCHA');
        } finally {
            setIsLoading(false);
        }
    }
  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
        <div className="card shadow p-4" style={{width: "100%", maxWidth:"400px"}}>
            <form method="post" role="form" onSubmit={handleSubmit}>
              
                <h2 className="text-center mb-4"> Inicie sesion</h2>
        
                    <div className="mb-3">
                    <label className='form-label' htmlFor="">Usuario: </label>
                    <input className='form-control' type="text" name='usuario' id='usuario' value={user} onChange={e => setUser(e.target.value)} placeholder='Nombre de usuario' required/>
                    <label className='form-label' htmlFor="">Contraseña: </label>
                    <input className='form-control' type="password" name='password' id='password' value={pass} onChange={e => setPass(e.target.value)} placeholder='Contraseña'  required/>
                    </div>
                    <br />
                    <div ref={recaptcharef} className='mb-3'></div>
                  <input
                      type="submit"
                      value={isLoading ? 'Autenticando...' : 'Ingresar'}
                      disabled={isLoading}
                      className="btn btn-primary full-width w-100"
                      id="btnIngresar"
                  />
            </form>
            <br />
            <hr />
            <span className='text-center'>No tiene una cuenta? <a href="/registrar">Registrese</a></span>
        </div>
    </div>
  )
}