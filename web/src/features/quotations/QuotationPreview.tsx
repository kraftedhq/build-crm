import { ArrowLeftIcon } from '@heroicons/react/24/solid';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader } from '../../components/Loaders/TableLoader';
import { TableData, TableError } from '../../components/Tables';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import CustomerNote from './CustomerNote';
import PreviewNote from './PreviewNote';

const QuotationPreview = () => {
  const { number } = useParams();

  const { data, isLoading, isError } = useGetRequest(`quotations/${number}`, `quotations-${number}`);

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const goBack = () => {
    navigate(-1);
  };

  const pdfRef = useRef<HTMLDivElement>(null);
  const generatePDF = async () => {
    setLoading(true);
    const content = pdfRef.current;

    const capture: any = document.querySelector('#note');
    if (content) {
      html2canvas(capture).then(async () => {
        const doc = new jsPDF();
        doc.setFontSize(20);

        const headerImageUrl = 'https://rbbuildings.s3.eu-west-1.amazonaws.com/website-images/RBB-Header.png';
        const footerImageUrl = 'https://rbbuildings.s3.eu-west-1.amazonaws.com/website-images/RBB-Footer.png';

        const getDataUrlFromImageUrl = async (imageUrl: string) => {
          const response = await fetch(imageUrl);
          const blob = await response.blob();
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(blob);
          });
        };

        const headerImageDataUrl = await getDataUrlFromImageUrl(headerImageUrl);
        const footerImageDataUrl = await getDataUrlFromImageUrl(footerImageUrl);

        const addHeaders = (pdf: any) => {
          const pageCount = pdf.internal.getNumberOfPages();
          const pageWidth = pdf.internal.pageSize.getWidth();
          const imageHeight = 30;

          for (let i = 1; i <= pageCount; i++) {
            pdf.setPage(i);
            pdf.addImage(headerImageDataUrl, 'PNG', 0, 5, pageWidth, imageHeight, undefined, 'FAST');
          }
        };

        const addFooters = (pdf: any) => {
          const pageCount = pdf.internal.getNumberOfPages();
          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          const imageHeight = 20;

          for (let i = 1; i <= pageCount; i++) {
            pdf.setPage(i);
            pdf.addImage(
              footerImageDataUrl,
              'PNG',
              0,
              pageHeight - imageHeight - 5,
              pageWidth,
              imageHeight,
              undefined,
              'FAST'
            );
          }
        };

        doc.html(content, {
          callback: function (doc: any) {
            addHeaders(doc);

            doc.setTextColor(255, 0, 0);
            doc.setFont('helvetica');
            addFooters(doc);
            doc.save('RB_Buildings_Quotation.pdf');
          },
          x: 10,
          y: 40,
          html2canvas: {
            scale: 0.14
          }
        });
        content.style.fontSize = `22px`;
        content.style.letterSpacing = `0.5px`;
        content.style.fontFamily = 'Inter, system-ui, sans-serif';
        content.style.color = `#000000`;
      });
    }
    setTimeout(() => {
      setLoading(false);
    }, 4000);
  };

  return (
    <DefaultLayout>
      {isLoading && <Loader />}
      {isError && <TableError />}
      {data === null && (
        <tr>
          <TableData>No data</TableData>
        </tr>
      )}

      <div style={{ display: 'none', top: 0 }}>
        <CustomerNote pdfRef={pdfRef} data={data?.data} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className=" flex flex-row items-center">
          <button onClick={goBack} className=" mr-4 cursor-pointer rounded-full bg-white p-3  hover:bg-gray-200">
            <ArrowLeftIcon className=" h-4" />
          </button>
          <h2 className="text-base font-bold text-black">Quotation Preview</h2>
        </div>

        <div className=" mb-4 flex flex-row gap-x-4">
          <button
            onClick={generatePDF}
            className="inline-flex items-center justify-center rounded bg-primary px-5 py-2 text-center text-sm font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
            {loading ? (
              <svg
                className="-ml-1 mr-3 h-5 w-5 animate-spin text-black"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24">
                <circle className="opacity-25" stroke="currentColor" strokeWidth="4" cx="12" cy="12" r="10"></circle>
                <path
                  className="opacity-75"
                  fill="#fff"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Download Quotation'
            )}
          </button>

          <Link
            to={`/dashboard/quotations/edit/${number}`}
            className="inline-flex items-center justify-center rounded bg-primary px-5 py-2 text-center text-sm font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
            Edit Material Details
          </Link>

          <Link
            to={`/dashboard/quotation-form/edit/${number}`}
            className="inline-flex items-center justify-center rounded bg-primary px-5 py-2 text-center text-sm font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
            Edit Quotation
          </Link>
        </div>
      </div>

      <PreviewNote data={data?.data} />
    </DefaultLayout>
  );
};

export default QuotationPreview;
