import React from 'react';
import { render, screen } from '@testing-library/react';
import ProgressBar from './ProgressBar';

describe('ProgressBar', () => {
  describe('rendering with various values', () => {
    it('renders with value 0', () => {
      render(<ProgressBar value={0} />);

      const track = screen.getByRole('progressbar');
      expect(track).toBeInTheDocument();
      expect(track).toHaveAttribute('aria-valuenow', '0');
      expect(track).toHaveAttribute('aria-valuemin', '0');
      expect(track).toHaveAttribute('aria-valuemax', '100');
    });

    it('renders with value 50', () => {
      render(<ProgressBar value={50} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '50');

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('50%');
    });

    it('renders with value 100', () => {
      render(<ProgressBar value={100} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '100');

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('100%');
    });

    it('clamps value above 100 to 100', () => {
      render(<ProgressBar value={150} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '100');

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('100%');
    });

    it('clamps value below 0 to 0', () => {
      render(<ProgressBar value={-20} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '0');

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('0%');
    });

    it('handles NaN value gracefully', () => {
      render(<ProgressBar value={NaN} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '0');
    });

    it('handles null value gracefully', () => {
      render(<ProgressBar value={null} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '0');
    });

    it('renders with a decimal value', () => {
      render(<ProgressBar value={33.33} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '33.33');

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('33.33%');
    });
  });

  describe('ARIA progressbar attributes', () => {
    it('has role="progressbar"', () => {
      render(<ProgressBar value={60} />);

      const track = screen.getByRole('progressbar');
      expect(track).toBeInTheDocument();
    });

    it('has aria-valuenow set to the current value', () => {
      render(<ProgressBar value={75} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuenow', '75');
    });

    it('has aria-valuemin set to 0', () => {
      render(<ProgressBar value={50} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuemin', '0');
    });

    it('has aria-valuemax set to 100', () => {
      render(<ProgressBar value={50} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-valuemax', '100');
    });

    it('has aria-label with default label and percentage', () => {
      render(<ProgressBar value={42} />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-label', 'Progress: 42%');
    });

    it('has aria-label with custom label and percentage', () => {
      render(<ProgressBar value={65} label="Upload progress" />);

      const track = screen.getByRole('progressbar');
      expect(track).toHaveAttribute('aria-label', 'Upload progress: 65%');
    });
  });

  describe('label display', () => {
    it('shows percentage label by default', () => {
      render(<ProgressBar value={80} />);

      const label = screen.getByTestId('progress-bar-label');
      expect(label).toBeInTheDocument();
      expect(label).toHaveTextContent('80%');
    });

    it('hides percentage label when showLabel is false', () => {
      render(<ProgressBar value={80} showLabel={false} />);

      const label = screen.queryByTestId('progress-bar-label');
      expect(label).not.toBeInTheDocument();
    });

    it('shows percentage label when showLabel is true', () => {
      render(<ProgressBar value={55} showLabel={true} />);

      const label = screen.getByTestId('progress-bar-label');
      expect(label).toBeInTheDocument();
      expect(label).toHaveTextContent('55%');
    });

    it('label has aria-hidden="true"', () => {
      render(<ProgressBar value={70} />);

      const label = screen.getByTestId('progress-bar-label');
      expect(label).toHaveAttribute('aria-hidden', 'true');
    });

    it('displays 0% for zero value', () => {
      render(<ProgressBar value={0} />);

      const label = screen.getByTestId('progress-bar-label');
      expect(label).toHaveTextContent('0%');
    });

    it('displays 100% for full value', () => {
      render(<ProgressBar value={100} />);

      const label = screen.getByTestId('progress-bar-label');
      expect(label).toHaveTextContent('100%');
    });
  });

  describe('size variants', () => {
    it('renders with sm size', () => {
      render(<ProgressBar value={50} size="sm" />);

      const track = screen.getByTestId('progress-bar-track');
      expect(track).toBeInTheDocument();
      expect(track.style.height).toBe('8px');
    });

    it('renders with md size (default)', () => {
      render(<ProgressBar value={50} />);

      const track = screen.getByTestId('progress-bar-track');
      expect(track).toBeInTheDocument();
      expect(track.style.height).toBe('12px');
    });

    it('renders with lg size', () => {
      render(<ProgressBar value={50} size="lg" />);

      const track = screen.getByTestId('progress-bar-track');
      expect(track).toBeInTheDocument();
      expect(track.style.height).toBe('18px');
    });

    it('falls back to md size for an invalid size prop', () => {
      render(<ProgressBar value={50} size="xl" />);

      const track = screen.getByTestId('progress-bar-track');
      expect(track.style.height).toBe('12px');
    });
  });

  describe('color variants', () => {
    it('renders with default canon color', () => {
      render(<ProgressBar value={50} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#C4161C');
    });

    it('renders with green color', () => {
      render(<ProgressBar value={50} color="green" />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#28A745');
    });

    it('renders with Green color (capitalized)', () => {
      render(<ProgressBar value={50} color="Green" />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#28A745');
    });

    it('renders with amber color', () => {
      render(<ProgressBar value={50} color="amber" />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#FFC107');
    });

    it('renders with red color', () => {
      render(<ProgressBar value={50} color="red" />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#DC3545');
    });

    it('renders with info color', () => {
      render(<ProgressBar value={50} color="info" />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#17A2B8');
    });

    it('renders with a custom CSS color value', () => {
      render(<ProgressBar value={50} color="#FF5733" />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#FF5733');
    });

    it('falls back to canon color for unknown color name', () => {
      render(<ProgressBar value={50} color="unknown" />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.backgroundColor).toBe('#C4161C');
    });
  });

  describe('animation prop', () => {
    it('does not apply transition when animated is false (default)', () => {
      render(<ProgressBar value={50} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.transition).toBe('none');
    });

    it('applies transition when animated is true', () => {
      render(<ProgressBar value={50} animated={true} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.transition).toBe('width 600ms ease-in-out');
    });

    it('does not apply transition when animated is explicitly false', () => {
      render(<ProgressBar value={75} animated={false} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.transition).toBe('none');
    });
  });

  describe('fill width', () => {
    it('sets fill width to 0% for value 0', () => {
      render(<ProgressBar value={0} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('0%');
    });

    it('sets fill width to 25% for value 25', () => {
      render(<ProgressBar value={25} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('25%');
    });

    it('sets fill width to 100% for value 100', () => {
      render(<ProgressBar value={100} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.width).toBe('100%');
    });

    it('sets minWidth to 2px when value is greater than 0', () => {
      render(<ProgressBar value={1} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.minWidth).toBe('2px');
    });

    it('sets minWidth to 0 when value is 0', () => {
      render(<ProgressBar value={0} />);

      const fill = screen.getByTestId('progress-bar-fill');
      expect(fill.style.minWidth).toBe('0');
    });
  });

  describe('className and style props', () => {
    it('applies custom className', () => {
      render(<ProgressBar value={50} className="custom-progress" />);

      const container = screen.getByTestId('progress-bar-container');
      expect(container).toHaveClass('custom-progress');
    });

    it('applies custom inline styles', () => {
      render(<ProgressBar value={50} style={{ marginTop: '20px' }} />);

      const container = screen.getByTestId('progress-bar-container');
      expect(container.style.marginTop).toBe('20px');
    });

    it('does not apply className when not provided', () => {
      render(<ProgressBar value={50} />);

      const container = screen.getByTestId('progress-bar-container');
      expect(container.className).toBe('');
    });
  });

  describe('container structure', () => {
    it('renders container, track, and fill elements', () => {
      render(<ProgressBar value={50} />);

      expect(screen.getByTestId('progress-bar-container')).toBeInTheDocument();
      expect(screen.getByTestId('progress-bar-track')).toBeInTheDocument();
      expect(screen.getByTestId('progress-bar-fill')).toBeInTheDocument();
    });

    it('renders label element when showLabel is true', () => {
      render(<ProgressBar value={50} showLabel={true} />);

      expect(screen.getByTestId('progress-bar-label')).toBeInTheDocument();
    });

    it('does not render label element when showLabel is false', () => {
      render(<ProgressBar value={50} showLabel={false} />);

      expect(screen.queryByTestId('progress-bar-label')).not.toBeInTheDocument();
    });
  });
});