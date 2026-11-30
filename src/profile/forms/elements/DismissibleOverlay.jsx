import React, {
  cloneElement, useCallback, useEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { OverlayTrigger } from '@openedx/paragon';

const HIDE_DELAY_MS = 150;

/**
 * Paragon OverlayTrigger for tooltips that meets WCAG 1.4.13: it closes on Escape
 * without moving focus, and stays open while the pointer moves onto it.
 */
const DismissibleOverlay = ({
  children, overlay, placement, trigger,
}) => {
  const [show, setShow] = useState(false);
  const hideTimer = useRef();
  const pointerOnOverlay = useRef(false);

  const cancelHide = () => clearTimeout(hideTimer.current);

  const hide = useCallback(() => {
    cancelHide();
    setShow(false);
  }, []);

  const handleToggle = (nextShow) => {
    cancelHide();
    if (nextShow) {
      setShow(true);
      return;
    }
    hideTimer.current = setTimeout(() => {
      if (!pointerOnOverlay.current) { setShow(false); }
    }, HIDE_DELAY_MS);
  };

  useEffect(() => cancelHide, []);

  useEffect(() => {
    if (!show) { return undefined; }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') { hide(); }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [show, hide]);

  const hoverableOverlay = cloneElement(overlay, {
    onMouseEnter: (event) => {
      pointerOnOverlay.current = true;
      cancelHide();
      overlay.props.onMouseEnter?.(event);
    },
    onMouseLeave: (event) => {
      pointerOnOverlay.current = false;
      hide();
      overlay.props.onMouseLeave?.(event);
    },
  });

  return (
    <OverlayTrigger
      placement={placement}
      trigger={trigger}
      overlay={hoverableOverlay}
      show={show}
      onToggle={handleToggle}
    >
      {children}
    </OverlayTrigger>
  );
};

DismissibleOverlay.propTypes = {
  children: PropTypes.element.isRequired,
  overlay: PropTypes.element.isRequired,
  placement: PropTypes.string,
  trigger: PropTypes.arrayOf(PropTypes.string),
};

DismissibleOverlay.defaultProps = {
  placement: 'top',
  trigger: ['hover', 'focus'],
};

export default DismissibleOverlay;
