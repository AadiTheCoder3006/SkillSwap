import React from 'react';

const Avatar = ({ src, border = 'none', size = 48, className = '' }) => {
  const borderVal = border || 'none';
  
  // Check if border is custom Base64 image
  const isCustomBorder = borderVal !== 'none' && (borderVal.startsWith('data:image/') || borderVal.includes('base64'));
  
  // Calculate inset for the image based on whether a border is active
  const hasBorder = borderVal !== 'none';
  const inset = hasBorder ? (size > 80 ? 6 : size > 40 ? 4 : 3) : 0;
  
  const wrapperStyle = {
    width: `${size}px`,
    height: `${size}px`,
    position: 'relative',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  };

  const imgStyle = {
    width: hasBorder ? `calc(100% - ${inset * 2}px)` : '100%',
    height: hasBorder ? `calc(100% - ${inset * 2}px)` : '100%',
    borderRadius: '50%',
    objectFit: 'cover',
    position: 'absolute',
    zIndex: 2,
    backgroundColor: 'var(--bg-card)',
  };

  return (
    <div 
      className={`avatar-wrapper ${hasBorder && !isCustomBorder ? `border-${borderVal}` : ''} ${className}`}
      style={wrapperStyle}
    >
      {/* If custom border, show the overlay spinning */}
      {isCustomBorder && (
        <div 
          className="avatar-custom-border-overlay" 
          style={{
            backgroundImage: `url(${borderVal})`
          }}
        />
      )}
      
      <img 
        src={src || "https://api.dicebear.com/7.x/adventurer/svg?seed=Aarav"} 
        alt="Avatar"
        className="avatar-img"
        style={imgStyle}
      />
    </div>
  );
};

export default Avatar;
