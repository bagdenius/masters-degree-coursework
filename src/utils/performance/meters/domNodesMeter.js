export class DomNodesMeter {
  constructor(label = 'chart') {
    this.label = label;
  }

  read(root = document) {
    return root.querySelectorAll('*').length;
  }
}
