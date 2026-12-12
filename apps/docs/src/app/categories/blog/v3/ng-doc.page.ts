import { NgDocPage } from '@ng-doc/core';
import BlogCategory from '../ng-doc.category';
import { ApplicationsCarouselComponent } from './applications-carousel.component';

const V3Page: NgDocPage = {
  title: 'vflow 3.0',
  mdFile: './index.md',
  category: BlogCategory,
  order: 1,
  demos: { ApplicationsCarouselComponent },
};

export default V3Page;
