// services/lesson-pdf.service.ts
import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { LessonData, LessonContribution } from '../../../models/mantinace/lessons/lesson-model';

@Injectable({ providedIn: 'root' })
export class LessonPDFService {
  async downloadContributionsPDF(lessonData: LessonData, contributions: LessonContribution[]): Promise<void> {
    if (!contributions.length) return;
    
    const element = this.createPDFElement(lessonData, contributions);
    document.body.appendChild(element);
    
    const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff', logging: false });
    document.body.removeChild(element);
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`contribuciones_${lessonData.title.replace(/[^a-z0-9]/gi, '_')}.pdf`);
  }

  async downloadSingleContributionPDF(contribution: LessonContribution, lessonData: LessonData): Promise<void> {
    const element = this.createSinglePDFElement(contribution, lessonData);
    document.body.appendChild(element);
    
    const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff', logging: false });
    document.body.removeChild(element);
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`contribucion_${contribution.id}.pdf`);
  }

  private createPDFElement(lessonData: LessonData, contributions: LessonContribution[]): HTMLElement {
    const element = document.createElement('div');
    element.style.padding = '20px';
    element.style.backgroundColor = 'white';
    element.style.fontFamily = 'Arial, sans-serif';
    element.style.maxWidth = '800px';
    element.style.margin = '0 auto';
    
    // Título
    const title = document.createElement('h1');
    title.textContent = `Contribuciones - ${lessonData.title}`;
    title.style.color = '#1976d2';
    title.style.borderBottom = '2px solid #1976d2';
    title.style.paddingBottom = '10px';
    title.style.marginBottom = '20px';
    element.appendChild(title);
    
    // Fecha
    const date = document.createElement('p');
    date.textContent = `Descargado el: ${new Date().toLocaleString()}`;
    date.style.color = '#666';
    date.style.fontSize = '12px';
    date.style.marginBottom = '20px';
    element.appendChild(date);
    
    // Tabla
    const table = document.createElement('table');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    ['#', 'Tipo', 'Autor', 'Contenido', 'Fecha'].forEach(text => {
      const th = document.createElement('th');
      th.textContent = text;
      th.style.border = '1px solid #ddd';
      th.style.padding = '10px';
      th.style.backgroundColor = '#1976d2';
      th.style.color = 'white';
      th.style.textAlign = 'left';
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    
    const tbody = document.createElement('tbody');
    contributions.forEach((contribution, index) => {
      const row = document.createElement('tr');
      
      const tdNum = document.createElement('td');
      tdNum.textContent = (index + 1).toString();
      tdNum.style.border = '1px solid #ddd';
      tdNum.style.padding = '8px';
      row.appendChild(tdNum);
      
      const tdType = document.createElement('td');
      tdType.textContent = contribution.type;
      tdType.style.border = '1px solid #ddd';
      tdType.style.padding = '8px';
      row.appendChild(tdType);
      
      const tdAuthor = document.createElement('td');
      tdAuthor.textContent = contribution.author;
      tdAuthor.style.border = '1px solid #ddd';
      tdAuthor.style.padding = '8px';
      row.appendChild(tdAuthor);
      
      const tdContent = document.createElement('td');
      tdContent.textContent = contribution.content.length > 100 ? contribution.content.substring(0, 100) + '...' : contribution.content;
      tdContent.style.border = '1px solid #ddd';
      tdContent.style.padding = '8px';
      row.appendChild(tdContent);
      
      const tdDate = document.createElement('td');
      tdDate.textContent = new Date(contribution.createdAt).toLocaleDateString();
      tdDate.style.border = '1px solid #ddd';
      tdDate.style.padding = '8px';
      row.appendChild(tdDate);
      
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    element.appendChild(table);
    
    return element;
  }

  private createSinglePDFElement(contribution: LessonContribution, lessonData: LessonData): HTMLElement {
    const element = document.createElement('div');
    element.style.padding = '30px';
    element.style.backgroundColor = 'white';
    element.style.fontFamily = 'Arial, sans-serif';
    element.style.maxWidth = '600px';
    element.style.margin = '0 auto';
    
    const title = document.createElement('h1');
    title.textContent = `Contribución de ${contribution.author}`;
    title.style.color = '#1976d2';
    title.style.borderBottom = '2px solid #1976d2';
    title.style.paddingBottom = '10px';
    element.appendChild(title);
    
    const metaInfo = document.createElement('div');
    metaInfo.style.marginBottom = '20px';
    metaInfo.style.padding = '12px';
    metaInfo.style.backgroundColor = '#f5f5f5';
    metaInfo.style.borderRadius = '8px';
    metaInfo.innerHTML = `
      <strong>Tipo:</strong> ${contribution.type}<br>
      <strong>Fecha:</strong> ${new Date(contribution.createdAt).toLocaleString()}<br>
      <strong>Lección:</strong> ${lessonData.title}
    `;
    element.appendChild(metaInfo);
    
    const contentBox = document.createElement('div');
    contentBox.textContent = contribution.content;
    contentBox.style.padding = '16px';
    contentBox.style.backgroundColor = '#fafafa';
    contentBox.style.borderRadius = '8px';
    contentBox.style.border = '1px solid #e0e0e0';
    contentBox.style.whiteSpace = 'pre-wrap';
    element.appendChild(contentBox);
    
    return element;
  }
}