import React from 'react';
import { render, screen } from '@testing-library/react';
import RAGIndicator from './RAGIndicator';

describe('RAGIndicator', () => {
  describe('rendering for each RAG status', () => {
    it('renders Green status with correct label and icon', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveAttribute('aria-label', 'Status: Green — On Track');
      expect(badge).toHaveAttribute('data-rag-status', 'green');
      expect(badge).toHaveTextContent('✓');
      expect(badge).toHaveTextContent('On Track');
    });

    it('renders Amber status with correct label and icon', () => {
      render(<RAGIndicator status="Amber" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveAttribute('aria-label', 'Status: Amber — At Risk');
      expect(badge).toHaveAttribute('data-rag-status', 'amber');
      expect(badge).toHaveTextContent('⚠');
      expect(badge).toHaveTextContent('At Risk');
    });

    it('renders Red status with correct label and icon', () => {
      render(<RAGIndicator status="Red" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveAttribute('aria-label', 'Status: Red — Critical');
      expect(badge).toHaveAttribute('data-rag-status', 'red');
      expect(badge).toHaveTextContent('✕');
      expect(badge).toHaveTextContent('Critical');
    });
  });

  describe('case-insensitive status handling', () => {
    it('renders lowercase green status correctly', () => {
      render(<RAGIndicator status="green" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('data-rag-status', 'green');
      expect(badge).toHaveTextContent('✓');
      expect(badge).toHaveTextContent('On Track');
    });

    it('renders lowercase amber status correctly', () => {
      render(<RAGIndicator status="amber" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('data-rag-status', 'amber');
      expect(badge).toHaveTextContent('⚠');
      expect(badge).toHaveTextContent('At Risk');
    });

    it('renders lowercase red status correctly', () => {
      render(<RAGIndicator status="red" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('data-rag-status', 'red');
      expect(badge).toHaveTextContent('✕');
      expect(badge).toHaveTextContent('Critical');
    });
  });

  describe('invalid or missing status', () => {
    it('defaults to Red status for an unknown status string', () => {
      render(<RAGIndicator status="unknown" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('data-rag-status', 'red');
      expect(badge).toHaveTextContent('✕');
      expect(badge).toHaveTextContent('Critical');
    });

    it('defaults to Red status for an empty string', () => {
      render(<RAGIndicator status="" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('data-rag-status', 'red');
    });
  });

  describe('custom label', () => {
    it('renders a custom label instead of the default', () => {
      render(<RAGIndicator status="Green" label="Healthy" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveTextContent('Healthy');
      expect(badge).not.toHaveTextContent('On Track');
    });

    it('renders the default label when no custom label is provided', () => {
      render(<RAGIndicator status="Amber" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveTextContent('At Risk');
    });
  });

  describe('size variants', () => {
    it('renders with sm size', () => {
      render(<RAGIndicator status="Green" size="sm" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
      expect(badge.style.fontSize).toBe('var(--font-size-xs, 0.75rem)');
      expect(badge.style.padding).toBe('2px 6px');
    });

    it('renders with md size (default)', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
      expect(badge.style.fontSize).toBe('var(--font-size-sm, 0.875rem)');
      expect(badge.style.padding).toBe('4px 10px');
    });

    it('renders with lg size', () => {
      render(<RAGIndicator status="Green" size="lg" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
      expect(badge.style.fontSize).toBe('var(--font-size-base, 1rem)');
      expect(badge.style.padding).toBe('6px 14px');
    });

    it('falls back to md size for an invalid size prop', () => {
      render(<RAGIndicator status="Green" size="xl" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
      expect(badge.style.fontSize).toBe('var(--font-size-sm, 0.875rem)');
      expect(badge.style.padding).toBe('4px 10px');
    });
  });

  describe('accessibility attributes', () => {
    it('has role="status" for screen reader announcement', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
    });

    it('has an aria-label with screen-reader-friendly text for Green', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('aria-label', 'Status: Green — On Track');
    });

    it('has an aria-label with screen-reader-friendly text for Amber', () => {
      render(<RAGIndicator status="Amber" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('aria-label', 'Status: Amber — At Risk');
    });

    it('has an aria-label with screen-reader-friendly text for Red', () => {
      render(<RAGIndicator status="Red" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('aria-label', 'Status: Red — Critical');
    });

    it('has a title attribute with label and status', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('title', 'On Track (Green)');
    });

    it('has a title attribute with custom label and status', () => {
      render(<RAGIndicator status="Amber" label="Warning" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveAttribute('title', 'Warning (Amber)');
    });

    it('icon span has aria-hidden="true"', () => {
      const { container } = render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      const iconSpans = badge.querySelectorAll('span');
      const iconSpan = iconSpans[0];
      expect(iconSpan).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('icon presence', () => {
    it('displays checkmark icon for Green status', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveTextContent('✓');
    });

    it('displays warning icon for Amber status', () => {
      render(<RAGIndicator status="Amber" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveTextContent('⚠');
    });

    it('displays cross icon for Red status', () => {
      render(<RAGIndicator status="Red" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveTextContent('✕');
    });
  });

  describe('className and style props', () => {
    it('applies custom className', () => {
      render(<RAGIndicator status="Green" className="custom-class" />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveClass('custom-class');
    });

    it('applies custom inline styles', () => {
      render(<RAGIndicator status="Green" style={{ marginTop: '10px' }} />);

      const badge = screen.getByRole('status');
      expect(badge.style.marginTop).toBe('10px');
    });

    it('does not apply className when not provided', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge.className).toBe('');
    });
  });

  describe('color styling', () => {
    it('applies green color for Green status', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge.style.color).toBe('#28A745');
    });

    it('applies amber color for Amber status', () => {
      render(<RAGIndicator status="Amber" />);

      const badge = screen.getByRole('status');
      expect(badge.style.color).toBe('#FFC107');
    });

    it('applies red color for Red status', () => {
      render(<RAGIndicator status="Red" />);

      const badge = screen.getByRole('status');
      expect(badge.style.color).toBe('#DC3545');
    });

    it('applies green background color for Green status', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge.style.backgroundColor).toBe('rgba(40, 167, 69, 0.1)');
    });

    it('applies amber background color for Amber status', () => {
      render(<RAGIndicator status="Amber" />);

      const badge = screen.getByRole('status');
      expect(badge.style.backgroundColor).toBe('rgba(255, 193, 7, 0.1)');
    });

    it('applies red background color for Red status', () => {
      render(<RAGIndicator status="Red" />);

      const badge = screen.getByRole('status');
      expect(badge.style.backgroundColor).toBe('rgba(220, 53, 69, 0.1)');
    });

    it('applies matching border color for Green status', () => {
      render(<RAGIndicator status="Green" />);

      const badge = screen.getByRole('status');
      expect(badge.style.borderColor).toBe('#28A745');
    });
  });
});