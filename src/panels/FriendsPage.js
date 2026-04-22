import PropTypes from 'prop-types';
import React, {useState, useEffect} from 'react';
import bridge from '@vkontakte/vk-bridge';

import { Panel, PanelHeader, Header, Button, Group, Cell, List, Div, Avatar, Banner, Image, ViewWidth, Tabbar, TabbarItem, SimpleCell, Users, FormItem, Input, View, Text, ModalRoot, ModalCard, SplitLayout, SplitCol, ButtonGroup, Placeholder} from '@vkontakte/vkui';

import { Icon28DonateCircleFillYellow, Icon28UsersOutline, Icon28UserCircleOutline, Icon28Square4Outline, Icon24ChevronCompactRight, Icon24ChevronCompactLeft } from '@vkontakte/icons';


const FriendsPage = ({ id, go }) => {
  const [users, setUsers] = useState([]);
  const [searchFriendsQuery, setSearchFriendsQuery] = useState(''); 
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [text, setText] = useState('three');
  const params = new URLSearchParams(window.location.search);
  const userId = params.get('vk_user_id');
  const [templates, setTemplates] = useState([]);
  const [photo, setPhoto] = useState('');
  const [first_name, setFirstName] = useState(''); 
  const [last_name, setLastName] = useState('');  

  const [null_friends, setNullFriends] = useState(''); 

  const [isVisibleFriends, setIsVisibleFriends] = useState(false);
	const toggleModalFriends = () => setIsVisibleFriends(!isVisibleFriends);
	const [isVisibleTemplates, setIsVisibleTemplates] = useState(true);
	const toggleModalTemplates = () => setIsVisibleTemplates(!isVisibleTemplates);
  const [isVisibleNullTemplates, setIsVisibleNullTemplates] = useState(false);
	const toggleModalNullTemplates = () => setIsVisibleNullTemplates(!isVisibleNullTemplates);

  const [isVisibleFriendsList, setIsVisibleFriendsList] = useState(true);
	const toggleModalFriendsList = () => setIsVisibleFriendsList(!isVisibleFriendsList);
	const [isVisibleNullFriends, setIsVisibleNullFriends] = useState(true);

  const [activeModal, setActiveModal] = useState(null);

	const modal = (
		<ModalRoot activeModal={activeModal}>
		  <ModalCard 
			id="notification"
			onClose={() => setActiveModal(null)}
			header="Пользователь не найден"
			actions={
			  <React.Fragment>
				<ButtonGroup mode="horizontal" stretched align="center">
				<Button mode='primary'  size="l" appearance="accent" stretched
				  onClick={() => {setActiveModal(null)}}>
				  Ок
				</Button>
				</ButtonGroup>
			  </React.Fragment>
			}
		  />
		</ModalRoot>
	  );

  useEffect(() => {
    history.pushState({}, '', window.location.pathname + window.location.search);
    async function fetchUsers() {
      const url = `https://aboutmeserver.ru/friendsUser/${userId}/`;
          const options = {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${window.location.search}`,
        },
    };
      const response = await fetch(url, options);
      const usersData = await response.json();
      setUsers(usersData.items);
    }
    fetchUsers();
    bridge.send('VKWebAppShowBannerAd', { // банерная реклама
			banner_location: 'bottom'
			})
			.then((data) => { 
			  if (data.result) {
			
			  }
			})
			.catch((error) => {

			});
  }, []);

  useEffect(() => {
		if(users.length === 0 ){
			setNullFriends('Список друзей пуст. Возможно, у вас приватный профиль или ваша страница доступна только авторизованным пользователям. Вы всё ещё можете найти страницу любого пользователя в "Про меня" в строке поиска');
      toggleModalFriendsList();
      setIsVisibleNullFriends(false);
		}
    else{
      setIsVisibleNullFriends(true);
      setNullFriends('');
    }
	  }, [users]); 

  const handleSearchFrinedsInputChange = (event) => {
    setSearchFriendsQuery(event.target.value); 
  };

  const handleSearchUserInputChange = (event) => {
    setSearchUserQuery(event.target.value); 
  };

  function removeVKPrefix(searchUserQuery) {
    if (searchUserQuery.startsWith('https://vk.com/')) {
        return searchUserQuery.substring(15);
    }
    if (searchUserQuery.startsWith('vk.com/')) {
      return searchUserQuery.substring(7);
  }
    return searchUserQuery;
  }

  function getTemplates(id) {
    return fetch(`https://aboutmeserver.ru/getUserTemplates/${id}/`)
      .then(response => response.json())
      .then(data => {
          setTemplates(data);
          if(data.length === 0){
            setIsVisibleNullTemplates(false);
          }
          else{
            setIsVisibleNullTemplates(true);
          }
          return data;
      });
  }

  function showAd() {
    bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
        .then((data) => {
            window.lastAdShown = new Date().getTime();
        })
        .catch((error) => { console.log(error); });
  } 

  function canShowAd() {
    if (!window.lastAdShown || (new Date().getTime() - window.lastAdShown > 30 * 1000)) {
        return true;
    } else {
        return false;
    }
  }

  const filteredUsers = users.filter(user => {
    const searchTerms = searchFriendsQuery.split(' ').map(term => term.toLowerCase());
    const firstName = user.first_name.toLowerCase();
    const lastName = user.last_name.toLowerCase();

    return searchTerms.some(term => firstName.includes(term) || lastName.includes(term));
  });

  const searchUser = async (event) => {
    event.preventDefault();
    try {
      const cleanedSearchUserQuery = removeVKPrefix(searchUserQuery);
        const response = await fetch(`https://aboutmeserver.ru/userSearch/${cleanedSearchUserQuery}/`);
        const data = await response.json();
       
        const response_unfo = await fetch(`https://aboutmeserver.ru/userInfoGet/${data[0].id}/`);
        const data_info = await response_unfo.json();
        toggleModalFriends(); 
        toggleModalTemplates(); 
        setPhoto(data_info[0].photo_200); 
        setFirstName(data_info[0].first_name); 
        setLastName(data_info[0].last_name); 
        getTemplates(data_info[0].id);    
        window.scrollTo(0, 0);
        bridge.send('VKWebAppCheckNativeAds', { ad_format: 'interstitial'}); // проверка на наличие рекламы

        bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' }) // реклама между окнами
        .then((data) => {
        })
        .catch((error) => { console.log(error); /* Ошибка */ });
    } catch (error) {
        setActiveModal('notification');
        console.error('Ошибка при получении данных пользователя: ', error);
    }
};

  return (
    <Panel id={id}>
      <Tabbar>
        <TabbarItem selected={text === 'one'} onClick={go} data-to="mypage" text="Моя страница">
          <Icon28UserCircleOutline />
        </TabbarItem>
        <TabbarItem selected={text === 'two'} onClick={go} data-to="allcategories" text="Все шаблоны">
          <Icon28Square4Outline />
        </TabbarItem>
        <TabbarItem selected={text === 'three'} onClick={() => setText('three')} text="Друзья">
          <Icon28UsersOutline />
        </TabbarItem>
        {/* <TabbarItem selected={text === 'four'} onClick={go} data-to="premiumpage" text="Premium">
          <Icon28DonateCircleFillYellow />
        </TabbarItem> */}
      </Tabbar>

      <Panel hidden={isVisibleFriends}>
 
      <Group>
        <FormItem htmlFor="searchUser" top="Ссылка на пользователя">
          <Input
            id="searchUser"
            type="text"
            mode="default"
            placeholder='https://vk.com/fire012'
            value={searchUserQuery}
            onChange={handleSearchUserInputChange}
          />
        </FormItem>
        <SplitLayout modal={modal} center>
          <SplitCol >
            <Div>
              <Button size="m" appearance="accent" stretched onClick={searchUser}>
                Найти пользователя
              </Button>
            </Div>
          </SplitCol>
        </SplitLayout>
       
      </Group>

      <FormItem htmlFor="searchFriends" style={{ position: 'sticky'}}>
        <Input
          id="searchFriends"
          type="text"
          mode="default"
          placeholder='Поиск друзей'
          value={searchFriendsQuery}
          onChange={handleSearchFrinedsInputChange}
        />
      </FormItem>

      <Group header={<Header mode="secondary">Список друзей</Header>} style={{ marginBottom: '60px'}}>
        <Panel hidden={isVisibleNullFriends}>
          <div style={{ padding: 20 }}>
              <Text>{null_friends}</Text>
          </div>
        </Panel>
        <Panel hidden={isVisibleFriendsList}>
          {filteredUsers.map((user) => (
            <SimpleCell key={user.id} before={<Avatar size={48} src={user.photo_200} />} onClick={() => {toggleModalFriends(); 
              toggleModalTemplates(); 
              setPhoto(user.photo_200); 
              setFirstName(user.first_name); 
              setLastName(user.last_name); 
              getTemplates(user.id); 
              window.scrollTo(0, 0);
              bridge.send('VKWebAppCheckNativeAds', { ad_format: 'interstitial'}); // проверка на наличие рекламы

              if (canShowAd()) {
                showAd();
              }
            }}>
              {user.first_name + " " + user.last_name}
            </SimpleCell>
          ))}
        </Panel>
      </Group>

      </Panel>

      <Panel hidden={isVisibleTemplates}>
      <Tabbar mode="horizontal" style={{ position: 'sticky', top: 0, zIndex: 100, width: "100%" }}>
        <Cell mode="horizontal" style={{ zIndex: 100, width: "100%" }} before={<Icon24ChevronCompactLeft/>} onClick={() => {
          toggleModalTemplates();
          toggleModalFriends();
          window.scrollTo(0, 0);
        }}><div><Text weight="1" height='30'>Назад</Text></div></Cell></Tabbar>

    <Group>
		  <Cell
			before={photo ? <Avatar src={photo}/> : null}>
			{`${first_name} ${last_name}`}
		  </Cell>
		</Group>

    <Panel hidden={isVisibleNullTemplates}>
			<Placeholder header={`У этого пользователя ещё нет ни одного шаблона. Попробуйте отправить приглашение в «Про меня»`}></Placeholder>
		</Panel>

< List style={{ marginBottom: '60px'}}>
		{templates.map(template => (

			<Banner
				before={
					<Image
					size={98}
					src={`https://aboutmeserver.ru/static/images/${template.template.image}`}
					/>
				}
			key={template.id}
			size={98}
			header={`${first_name} - ${template.template.text}`} 
			onClick={() => {} }
			/>
		))}
	</List>
      </Panel>
      
    </Panel>
 
  );
};

FriendsPage.propTypes = {
	id: PropTypes.string.isRequired,
	go: PropTypes.func.isRequired,
};

export default FriendsPage;