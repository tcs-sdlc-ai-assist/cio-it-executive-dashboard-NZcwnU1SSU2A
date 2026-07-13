require('@testing-library/jest-dom');

// Mock D3.js SVG rendering for JSDOM environment
// JSDOM does not support SVG layout methods that D3 relies on
const originalCreateElementNS = document.createElementNS;
document.createElementNS = function (namespaceURI, qualifiedName) {
  const element = originalCreateElementNS.call(document, namespaceURI, qualifiedName);

  if (namespaceURI === 'http://www.w3.org/2000/svg') {
    if (!element.getBBox) {
      element.getBBox = jest.fn().mockReturnValue({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
      });
    }

    if (!element.getComputedTextLength) {
      element.getComputedTextLength = jest.fn().mockReturnValue(0);
    }

    if (!element.getTotalLength) {
      element.getTotalLength = jest.fn().mockReturnValue(0);
    }

    if (!element.getPointAtLength) {
      element.getPointAtLength = jest.fn().mockReturnValue({ x: 0, y: 0 });
    }

    if (!element.createSVGPoint) {
      element.createSVGPoint = jest.fn().mockReturnValue({
        x: 0,
        y: 0,
        matrixTransform: jest.fn().mockReturnValue({ x: 0, y: 0 }),
      });
    }

    if (!element.getScreenCTM) {
      element.getScreenCTM = jest.fn().mockReturnValue({
        a: 1, b: 0, c: 0, d: 1, e: 0, f: 0,
        inverse: jest.fn().mockReturnValue({
          a: 1, b: 0, c: 0, d: 1, e: 0, f: 0,
        }),
      });
    }
  }

  return element;
};

// Mock window.ResizeObserver which D3 responsive charts may use
class ResizeObserverMock {
  constructor(callback) {
    this.callback = callback;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.ResizeObserver = window.ResizeObserver || ResizeObserverMock;

// Mock window.matchMedia for responsive components
window.matchMedia = window.matchMedia || jest.fn().mockImplementation((query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: jest.fn(),
  removeListener: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
}));