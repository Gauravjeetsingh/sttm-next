import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { connect } from 'react-redux';
import { Icon, SideLabeledButton, PrimaryButton, DoodleLogo } from '@sikhi-ui/core';

import { setSidebarOpen } from '@/features/actions';
import { useGetUser } from '@/hooks';


const HeaderActions = () => {
  const { user } = useGetUser();
  const loginUrl = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;

  if (user) {
    return (
      <>
        <PrimaryButton
          variant="light"
          shape="circle"
          aria-label="Notifications"
          className="header-notification-btn"
        >
          <Icon name="notification" size={20} />
        </PrimaryButton>
        <PrimaryButton
          variant="image"
          shape="circle"
          status="green"
          onClick={() => { window.location.href = '/user/favourite-shabads'; }}
          imageSrc='/assets/images/sttm_icon.png'
          imageAlt="Profile"
          aria-label={`${user.firstname} ${user.lastname}`}
        />
      </>
    );
  }

  return (
    <PrimaryButton
      variant="secondary"
      aria-label="Sign In"
      shape='circle'
      className="header-signin-btn"
      onClick={() => { window.location.href = loginUrl; }}
    >
      Sign In
    </PrimaryButton>
  );
};

class Header extends React.PureComponent {
  static defaultProps = { isHome: false, location: { search: '' } };

  static propTypes = {
    isHome: PropTypes.bool,
    isController: PropTypes.bool,
    fullScreenMode: PropTypes.bool,
    location: PropTypes.shape({
      search: PropTypes.string,
    }),
    history: PropTypes.shape({ push: PropTypes.func }),
    setSidebarOpen: PropTypes.func,
    isSidebarOpen: PropTypes.bool,
  };


  render() {
    const {
      props: {
        isHome,
        fullScreenMode,
        isController,
      },
    } = this;

    if (fullScreenMode) {
      return null;
    }

    if (isController) {
      return (
        <div className="top-bar no-select" id="controller-bar">
          <div className="top-bar-wrapper row controller-header">
            <div className="top-bar-title">
              <Link id="sync-logo" to="/" aria-label="back to home" />
              <span className="logo-text">
                <span className="bolder">Bani</span> Controller
              </span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        id="nav-bar"
        className={`top-bar no-select ${isHome ? 'top-bar-naked' : ''}`}
      >
        <Link to="/" aria-label="back to home">
          <DoodleLogo height={48} width={150} />
        </Link>
        <HeaderActions />
        {!this.props.isSidebarOpen && (
          <SideLabeledButton
            className="header-menu-btn"
            label="Menu"
            icon={<Icon name="menu" size={24} />}
            direction="right"
            variant='filled'
            onClick={() => this.props.setSidebarOpen(true)}
          />
        )}
      </div>
    );
  }
}

const mapStateToProps = ({ isSidebarOpen }) => ({ isSidebarOpen });

const mapDispatchToProps = {
  setSidebarOpen,
};

export default connect(mapStateToProps, mapDispatchToProps)(Header);
