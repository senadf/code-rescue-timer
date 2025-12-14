import { CPRTimer } from '@/components/cpr/CPRTimer';
import { Helmet } from 'react-helmet-async';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>RCP Timer - Cronômetro para Ressuscitação Cardiopulmonar</title>
        <meta name="description" content="Cronômetro profissional para RCP com alertas de ciclo de 2 minutos, controle de medicação e geração de relatório. Desenvolvido para socorristas." />
        <meta name="theme-color" content="#000000" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </Helmet>
      <CPRTimer />
    </>
  );
};

export default Index;
