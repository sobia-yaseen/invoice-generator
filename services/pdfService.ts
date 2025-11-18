import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const generatePdf = (elementId: string, fileName: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const input = document.getElementById(elementId);
    if (!input) {
      const errorMsg = `Element with id "${elementId}" not found.`;
      console.error(errorMsg);
      return reject(new Error(errorMsg));
    }

    // A temporary class is added to ensure html2canvas captures the element
    // at a consistent and high-quality width.
    input.classList.add('pdf-render-width');

    html2canvas(input, { 
      scale: 3, // Increased scale for a sharper, higher-resolution PDF output.
      useCORS: true,
      backgroundColor: '#ffffff'
    }).then((canvas: HTMLCanvasElement) => {
      // The class is removed immediately after capture to avoid affecting the web view.
      input.classList.remove('pdf-render-width');
      
      try {
        const imgData = canvas.toDataURL('image/png', 1.0); // Use full quality PNG
        const pdf = new jsPDF({
          orientation: 'p',
          unit: 'mm',
          format: 'a4'
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const canvasAspectRatio = canvasWidth / canvasHeight;
        
        // Calculate the height for the image to fit the full page width
        // while maintaining its original aspect ratio.
        const renderHeight = pdfWidth / canvasAspectRatio;
        
        // This logic makes the captured HTML content (which includes its own padding)
        // fill the entire width of the PDF page. This eliminates the "double margin"
        // effect and makes the PDF look more like a native document rather than a screenshot.
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, renderHeight);
        
        pdf.save(fileName);
        resolve();
      } catch (error) {
        console.error("Error during PDF creation:", error);
        reject(error);
      }
    }).catch(error => {
        input.classList.remove('pdf-render-width');
        console.error("Error during html2canvas execution:", error);
        reject(error);
    });
  });
};