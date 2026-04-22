import PropTypes from 'prop-types';
import React, {useState} from 'react';

import { Panel, PanelHeader, Header, Button, Group, Cell, Div, Avatar, Banner, Image, ViewWidth, Tabbar, TabbarItem, Text, Title} from '@vkontakte/vkui';

import { Icon28DonateCircleFillYellow, Icon28UsersOutline, Icon28UserCircleOutline, Icon28Square4Outline, Icon28AppleOutline  } from '@vkontakte/icons';

const TemplatesPage = ({ id, go, fetchedUser }) => {
	return(
	<Panel id={id}>

        <Tabbar mode="horizontal" style={{ position: 'static'}}>
        <TabbarItem selected={text === 'one'} onClick={go} data-to="mypage" text="Моя страница">
            <Icon28UserCircleOutline />
        </TabbarItem>
        <TabbarItem selected={text === 'two'} onClick={() => setText('two')} text="Все шаблоны">
            <Icon28Square4Outline />
        </TabbarItem>
        <TabbarItem selected={text === 'three'}  onClick={go} data-to="friendspage" text="Друзья">
            <Icon28UsersOutline />
        </TabbarItem>
        {/* <TabbarItem selected={text === 'four'} onClick={go} data-to="premiumpage" text="Premium">
            <Icon28DonateCircleFillYellow />
        </TabbarItem> */}
        </Tabbar>
	</Panel>
	)

}

TemplatesPage.propTypes = {
	id: PropTypes.string.isRequired,
	go: PropTypes.func.isRequired,
};

export default TemplatesPage;